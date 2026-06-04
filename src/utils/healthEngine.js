export const calculatePetState = (usedMinutes, limitMinutes, hoursSinceWithered = null) => {
    // Gradual Recovery Logic
    // If the pet was withered and the user is on a healing streak
    if (hoursSinceWithered !== null) {
        // If they break the rules while recovering, pet instantly withers again
        if (usedMinutes >= limitMinutes) {
            return 'withered';
        }
        
        // Healing checkpoints
        if (hoursSinceWithered >= 24) return 'happy';
        if (hoursSinceWithered >= 12) return 'worried';
        if (hoursSinceWithered >= 6) return 'begging';
        
        // Under 6 hours of good behavior = still withered
        return 'withered';
    }

    // Standard State Machine Logic based on screen time limit
    if (limitMinutes <= 0) return 'happy'; // Safeguard against 0 limit
    
    const percentage = usedMinutes / limitMinutes;

    if (percentage >= 1.0) return 'withered'; // 100%+
    if (percentage >= 0.75) return 'begging'; // 75% - 99%
    if (percentage >= 0.50) return 'worried'; // 50% - 74%
    
    return 'happy'; // 0% - 49%
};
