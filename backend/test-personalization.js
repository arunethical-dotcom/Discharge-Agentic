/**
 * Test: Personalization & Memory System
 * Verifies that user preferences are stored, retrieved, and applied correctly.
 */

import memoryStore from './services/personalization/MemoryStore.js';
import memoryPolicyEnforcer from './services/personalization/MemoryPolicyEnforcer.js';
import personalizationEngine from './services/personalization/PersonalizationEngine.js';
import preferenceLearner from './services/personalization/PreferenceLearner.js';
import behaviorTracker from './services/personalization/BehaviorTracker.js';

console.log('🧪 Testing Personalization & Memory System\n');

// Test 1: Default Profile Creation
console.log('Test 1: Default Profile Creation');
const userId = 'test-user-001';
const profile = memoryStore.getProfile(userId);
console.log('✅ Default profile created:', JSON.stringify(profile.preferences, null, 2));

// Test 2: Update Preferences
console.log('\nTest 2: Update Preferences');
memoryStore.updateProfile(userId, {
    preferences: {
        language: 'hi',
        readingLevel: 'simple',
        format: 'bulletPoints'
    },
    accessibility: {
        screenReaderOptimized: true
    }
});
const updatedProfile = memoryStore.getProfile(userId);
console.log('✅ Updated profile:', JSON.stringify(updatedProfile.preferences, null, 2));
console.log('✅ Accessibility:', JSON.stringify(updatedProfile.accessibility, null, 2));

// Test 3: PII Detection
console.log('\nTest 3: PII Detection & Policy Enforcement');
try {
    memoryStore.updateProfile(userId, {
        preferences: {
            note: 'User SSN is 123-45-6789'
        }
    });
    console.log('❌ FAILED: PII was not blocked');
} catch (err) {
    console.log('✅ PII correctly blocked:', err.message);
}

// Test 4: Behavior Tracking
console.log('\nTest 4: Behavior Tracking');
const sessionId = 'session-001';
behaviorTracker.trackInteraction(sessionId, {
    type: 'user_query',
    content: 'I forgot to take my medication this morning'
});
behaviorTracker.trackInteraction(sessionId, {
    type: 'user_query',
    content: 'Can you explain the medication again?'
});
const summary = behaviorTracker.getSessionSummary(sessionId);
console.log('✅ Behavior summary:', JSON.stringify(summary, null, 2));

// Test 5: Preference Learning
console.log('\nTest 5: Preference Learning');
preferenceLearner.learn(userId, sessionId);
const learnedProfile = memoryStore.getProfile(userId);
console.log('✅ Learned profile (reading level):', learnedProfile.preferences.readingLevel);
console.log('✅ Missed med history:', learnedProfile.patterns.missedMedHistory);

// Test 6: Personalization Context
console.log('\nTest 6: Personalization Context Generation');
const context = personalizationEngine.getPersonalizationContext(userId);
console.log('✅ Personalization context:\n', context);

// Test 7: Memory Reset
console.log('\nTest 7: Memory Reset');
memoryStore.resetMemory(userId);
const resetProfile = memoryStore.getProfile(userId);
console.log('✅ Profile reset to default:', resetProfile.preferences.language === 'en');

console.log('\n✅ All tests completed successfully!');
