import { HttpStatus, Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import axios, { AxiosError } from 'axios';
import { AppException } from '../../exceptions/app.exception';

export interface GeocodeAddressDto {
  street?: string;
  city: string;
  postCode?: string;
  country?: string;
}

export interface GeocodeResponseDto {
  success: boolean;
  data?: {
    latitude: number;
    longitude: number;
    formattedAddress: string;
    street?: string;
    city: string;
    postCode?: string;
    country: string;
  };
  error?: string;
}

interface GoogleGeocodingResponse {
  status: string;
  error_message?: string;
  results: Array<{
    formatted_address: string;
    geometry: {
      location: {
        lat: number;
        lng: number;
      };
    };
  }>;
}

interface SaudiCity {
  name: string;
  lat: number;
  lng: number;
}

@Injectable()
export class GeocodingService {
  private readonly logger = new Logger(GeocodingService.name);
  private readonly googleMapsApiKey?: string;

  // Saudi major cities database
  private readonly saudiMajorCities: SaudiCity[] = [
    { name: 'Abha', lat: 18.2164, lng: 42.5053 },
    { name: 'Al Bahah', lat: 20.0292, lng: 41.4654 },
    { name: 'Al Jubail', lat: 27.0111, lng: 49.6583 },
    { name: 'Al Kharj', lat: 24.1554, lng: 47.3346 },
    { name: 'Al Qatif', lat: 26.5652, lng: 49.9964 },
    { name: 'Arar', lat: 30.9833, lng: 41.0167 },
    { name: 'Buraydah', lat: 26.326, lng: 43.975 },
    { name: 'Dammam', lat: 26.4207, lng: 50.0888 },
    { name: 'Dhahran', lat: 26.2361, lng: 50.0393 },
    { name: 'Hafr Al Batin', lat: 28.4314, lng: 45.9636 },
    { name: 'Hail', lat: 27.5236, lng: 41.6966 },
    { name: 'Hofuf', lat: 25.3687, lng: 49.5875 },
    { name: 'Jazan', lat: 16.8892, lng: 42.5511 },
    { name: 'Jeddah', lat: 21.4858, lng: 39.1925 },
    { name: 'Khamis Mushait', lat: 18.3, lng: 42.7333 },
    { name: 'Khobar', lat: 26.2794, lng: 50.2083 },
    { name: 'Mecca', lat: 21.3891, lng: 39.8579 },
    { name: 'Medina', lat: 24.5247, lng: 39.5692 },
    { name: 'Mubarraz', lat: 25.406, lng: 49.5939 },
    { name: 'Najran', lat: 17.4924, lng: 44.1277 },
    { name: 'Qurayyat', lat: 31.3322, lng: 37.3428 },
    { name: 'Rafha', lat: 29.6344, lng: 43.5175 },
    { name: 'Riyadh', lat: 24.7136, lng: 46.6753 },
    { name: 'Sabya', lat: 17.15, lng: 42.6303 },
    { name: 'Sakaka', lat: 29.9697, lng: 40.2064 },
    { name: 'Tabuk', lat: 28.3835, lng: 36.5552 },
    { name: 'Taif', lat: 21.2703, lng: 40.4158 },
    { name: 'Turaif', lat: 31.6667, lng: 38.6667 },
    { name: 'Unaizah', lat: 26.0941, lng: 43.9735 },
    { name: 'Yanbu', lat: 24.089, lng: 38.0686 },
  ];

  constructor(private readonly configService: ConfigService) {
    this.googleMapsApiKey = this.configService.get<string>(
      'GOOGLE_MAPS_API_KEY',
    );

    if (!this.googleMapsApiKey) {
      this.logger.warn(
        'Google Maps API key not configured. Falling back to city-based geocoding for Saudi Arabia.',
      );
    }
  }

  async geocodeAddress(
    addressDto: GeocodeAddressDto,
  ): Promise<GeocodeResponseDto> {
    const address = this.buildAddressString(addressDto);

    // If Google Maps API is not configured, use city-based fallback
    if (!this.googleMapsApiKey) {
      this.logger.debug(`Using fallback geocoding for address: ${address}`);
      return this.fallbackGeocode(addressDto);
    }

    try {
      const response = await axios.get<GoogleGeocodingResponse>(
        'https://maps.googleapis.com/maps/api/geocode/json',
        {
          params: {
            address,
            key: this.googleMapsApiKey,
          },
          timeout: 10_000,
        },
      );

      const geocoded = response.data.results[0];

      if (response.data.status !== 'OK' || !geocoded) {
        this.logger.warn(
          `Google Maps geocoding failed for "${address}". Falling back to city-based geocoding.`,
        );
        return this.fallbackGeocode(addressDto);
      }

      return {
        success: true,
        data: {
          latitude: geocoded.geometry.location.lat,
          longitude: geocoded.geometry.location.lng,
          formattedAddress: geocoded.formatted_address,
          street: addressDto.street,
          city: addressDto.city,
          postCode: addressDto.postCode,
          country: addressDto.country ?? 'Saudi Arabia',
        },
      };
    } catch (error) {
      if (error instanceof AppException) {
        throw error;
      }

      this.logger.error(
        `Google geocoding request failed for "${address}": ${this.errorMessage(error)}. Falling back to city-based geocoding.`,
      );

      // Fallback to city-based geocoding on error
      return this.fallbackGeocode(addressDto);
    }
  }

  /**
   * Fallback geocoding method that uses a city database for Saudi Arabia
   */
  private fallbackGeocode(addressDto: GeocodeAddressDto): GeocodeResponseDto {
    const cityName = addressDto.city;
    const country = addressDto.country ?? 'Saudi Arabia';

    // Only provide fallback for Saudi Arabia
    if (country.toLowerCase() !== 'saudi arabia') {
      throw new AppException(
        'GEOCODING_NOT_AVAILABLE',
        `Geocoding is not available for ${country} without Google Maps API key. Please configure GOOGLE_MAPS_API_KEY.`,
        HttpStatus.BAD_REQUEST,
      );
    }

    // Find city in the database (case-insensitive search)
    const city = this.findCityByName(cityName);

    if (!city) {
      // If city not found, provide a helpful error with available cities
      const availableCities = this.saudiMajorCities
        .map((c) => c.name)
        .slice(0, 10)
        .join(', ');

      throw new AppException(
        'CITY_NOT_FOUND',
        `City "${cityName}" not found in Saudi Arabia major cities database. Available cities include: ${availableCities} and more. Please use a valid city name or configure GOOGLE_MAPS_API_KEY for precise geocoding.`,
        HttpStatus.BAD_REQUEST,
      );
    }

    this.logger.debug(
      `Using fallback coordinates for ${cityName}: (${city.lat}, ${city.lng})`,
    );

    // Build formatted address without precise street-level coordinates
    const formattedAddress = this.buildAddressString(addressDto);

    return {
      success: true,
      data: {
        latitude: city.lat,
        longitude: city.lng,
        formattedAddress,
        street: addressDto.street,
        city: addressDto.city,
        postCode: addressDto.postCode,
        country: 'Saudi Arabia',
      },
    };
  }

  /**
   * Find a city by name with case-insensitive matching
   */
  private findCityByName(cityName: string): SaudiCity | undefined {
    const normalizedInput = cityName.toLowerCase().trim();

    // Exact match
    let city = this.saudiMajorCities.find(
      (c) => c.name.toLowerCase() === normalizedInput,
    );

    if (city) return city;

    // Partial match (e.g., "Riyadh" matches "Riyadh", "Dammam" matches "Dammam")
    city = this.saudiMajorCities.find(
      (c) =>
        c.name.toLowerCase().includes(normalizedInput) ||
        normalizedInput.includes(c.name.toLowerCase()),
    );

    return city;
  }

  /**
   * Get all supported cities (useful for validation)
   */
  getSupportedCities(): string[] {
    return this.saudiMajorCities.map((c) => c.name);
  }

  buildAddressString(addressDto: GeocodeAddressDto): string {
    return [
      addressDto.street,
      addressDto.city,
      addressDto.postCode,
      addressDto.country ?? 'Saudi Arabia',
    ]
      .map((part) => part?.trim())
      .filter(Boolean)
      .join(', ');
  }

  private errorMessage(error: unknown): string {
    if (error instanceof AxiosError) {
      return [error.response?.status, error.response?.statusText, error.message]
        .filter(Boolean)
        .join(' ');
    }

    return error instanceof Error ? error.message : String(error);
  }
}
