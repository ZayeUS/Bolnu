export type ReminderPreference = {
  notification_type: string;
  scheduled_time: string;
  days_of_week: number[];
  is_enabled: boolean;
};
