import UsageStatsManager from 'react-native-usage-stats-manager';

/**
 * Checks if the app has permission to read Usage Stats.
 * If not, it can prompt the user to open the Settings screen.
 */
export const checkUsagePermission = async (promptIfNotGranted = true) => {
    try {
        const hasPermission = await UsageStatsManager.checkForPermission();
        if (!hasPermission && promptIfNotGranted) {
            UsageStatsManager.showUsageAccessSettings('');
        }
        return hasPermission;
    } catch (error) {
        console.error("Error checking usage permission:", error);
        return false;
    }
};

/**
 * Gets the total foreground time (in minutes) for the specified package names today.
 * @param {Array<string>} targetPackages - Array of package names (e.g., ['com.zhiliaoapp.musically', 'com.instagram.android'])
 * @returns {number} - Total minutes spent in those apps today.
 */
export const getTodayUsageForDangerApps = async (targetPackages) => {
    try {
        const hasPermission = await checkUsagePermission(false);
        if (!hasPermission) return 0;

        // Calculate midnight today
        const now = new Date();
        const startOfDay = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
        const endOfDay = now.getTime();

        // 0 = INTERVAL_DAILY usually, but we'll use exact milliseconds
        const stats = await UsageStatsManager.queryUsageStats(0, startOfDay, endOfDay);
        
        let totalMilliseconds = 0;

        // stats is usually an array or object mapping package name to data
        if (Array.isArray(stats)) {
            stats.forEach(app => {
                if (targetPackages.includes(app.packageName)) {
                    totalMilliseconds += app.totalTimeInForeground;
                }
            });
        } else {
            // Some versions return an object map
            for (const packageName in stats) {
                if (targetPackages.includes(packageName)) {
                    totalMilliseconds += stats[packageName].totalTimeInForeground;
                }
            }
        }

        return Math.floor(totalMilliseconds / 1000 / 60); // Convert ms to minutes
    } catch (error) {
        console.error("Error fetching usage stats:", error);
        return 0;
    }
};
