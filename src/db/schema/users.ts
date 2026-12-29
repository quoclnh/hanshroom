import {
  boolean,
  integer,
  pgTable,
  text,
  timestamp,
  uuid,
} from 'drizzle-orm/pg-core';
import {
  learningFocusEnum,
  themeModeEnum,
  uiLocaleEnum,
  userRoleEnum,
} from './enums';

export const userProfiles = pgTable('user_profiles', {
  id: uuid('id').primaryKey(), // Matches Auth provider user_id (INV-8)
  displayName: text('display_name').notNull().default('Learner'),
  uiLocale: uiLocaleEnum('ui_locale').notNull().default('en'),
  theme: themeModeEnum('theme').notNull().default('light'),
  role: userRoleEnum('role').notNull().default('learner'),
  onboardingCompleted: boolean('onboarding_completed').notNull().default(false),
  createdAt: timestamp('created_at', { withTimezone: true })
    .notNull()
    .defaultNow(),
  updatedAt: timestamp('updated_at', { withTimezone: true })
    .notNull()
    .defaultNow(),
});

export const userPreferences = pgTable('user_preferences', {
  userId: uuid('user_id')
    .primaryKey()
    .references(() => userProfiles.id, { onDelete: 'cascade' }),
  dailyTimeMinutes: integer('daily_time_minutes').notNull().default(15),
  learningFocus: learningFocusEnum('learning_focus')
    .notNull()
    .default('balanced'),
  showPinyinDefault: boolean('show_pinyin_default').notNull().default(true),
  showSecondaryLocale: boolean('show_secondary_locale').notNull().default(false),
  timezone: text('timezone').notNull().default('UTC'),
  fsrsTargetRetention: text('fsrs_target_retention').notNull().default('0.90'),
  createdAt: timestamp('created_at', { withTimezone: true })
    .notNull()
    .defaultNow(),
  updatedAt: timestamp('updated_at', { withTimezone: true })
    .notNull()
    .defaultNow(),
});
