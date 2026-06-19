export interface FeatureFlags {
  categoriesEnabled: boolean;
  advancedTaskFormEnabled: boolean;
}

export const DEFAULT_FEATURE_FLAGS: FeatureFlags = {
  categoriesEnabled: true,
  advancedTaskFormEnabled: true
};
