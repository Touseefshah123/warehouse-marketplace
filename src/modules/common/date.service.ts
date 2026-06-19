import { Injectable } from '@nestjs/common';

@Injectable()
export class DateService {
  currentMonthWindow(): { firstDay: Date; lastDay: Date; nextFirstDay: Date } {
    const now = new Date();
    return {
      firstDay: new Date(now.getFullYear(), now.getMonth(), 1),
      lastDay: new Date(now.getFullYear(), now.getMonth() + 1, 0, 23, 59, 59, 999),
      nextFirstDay: new Date(now.getFullYear(), now.getMonth() + 1, 1),
    };
  }

  endingSoonWindow(days = 30): { today: Date; soonDate: Date } {
    const today = this.startOfToday();
    const soonDate = new Date(today);
    soonDate.setDate(today.getDate() + days);
    return { today, soonDate };
  }

  startOfToday(): Date {
    const d = new Date();
    d.setHours(0, 0, 0, 0);
    return d;
  }
}
