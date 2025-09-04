const User = require('../models/User');

/**
 * AI-powered room recommendation algorithm
 * Calculates compatibility scores between students and rooms based on preferences
 */
class RoomRecommendationEngine {
  constructor() {
    this.compatibilityWeights = {
      studyHabits: 0.25,
      noiseTolerance: 0.20,
      cleanliness: 0.15,
      socialLevel: 0.15,
      roomType: 0.10,
      amenities: 0.10,
      budget: 0.03,
      location: 0.02
    };
  }

  /**
   * Calculate compatibility score between a student and a room
   * @param {Object} student - Student user object with preferences
   * @param {Object} room - Room object with details
   * @returns {number} Compatibility score (0-100)
   */
  calculateCompatibilityScore(student, room) {
    let totalScore = 0;
    const prefs = student.preferences || {};

    // Study habits compatibility
    totalScore += this.calculateStudyHabitsScore(prefs.studyHabits, room) * this.compatibilityWeights.studyHabits;

    // Noise tolerance compatibility
    totalScore += this.calculateNoiseScore(prefs.noiseTolerance, room) * this.compatibilityWeights.noiseTolerance;

    // Cleanliness compatibility
    totalScore += this.calculateCleanlinessScore(prefs.cleanliness, room) * this.compatibilityWeights.cleanliness;

    // Social level compatibility
    totalScore += this.calculateSocialScore(prefs.socialLevel, room) * this.compatibilityWeights.socialLevel;

    // Room type preference
    totalScore += this.calculateRoomTypeScore(prefs.roomType, room) * this.compatibilityWeights.roomType;

    // Amenities matching
    totalScore += this.calculateAmenitiesScore(prefs.amenities || [], room) * this.compatibilityWeights.amenities;

    // Budget compatibility
    totalScore += this.calculateBudgetScore(prefs.budget, room) * this.compatibilityWeights.budget;

    // Location preference
    totalScore += this.calculateLocationScore(prefs.location, room) * this.compatibilityWeights.location;

    return Math.round(Math.max(0, Math.min(100, totalScore)));
  }

  calculateStudyHabitsScore(studyHabits, room) {
    // Rooms in quiet areas are better for early birds and night owls
    const quietAreas = ['Quiet Area', 'Near Facilities'];
    const isQuietArea = quietAreas.includes(room.location);

    switch (studyHabits) {
      case 'Early Bird':
        return isQuietArea ? 90 : 70;
      case 'Night Owl':
        return isQuietArea ? 85 : 75;
      case 'Flexible':
        return 80;
      default:
        return 75;
    }
  }

  calculateNoiseScore(noiseTolerance, room) {
    const socialAreas = ['Central', 'Near Entrance'];
    const isSocialArea = socialAreas.includes(room.location);

    switch (noiseTolerance) {
      case 'Very Quiet':
        return isSocialArea ? 60 : 90;
      case 'Moderate':
        return 80;
      case 'Social':
        return isSocialArea ? 90 : 70;
      default:
        return 75;
    }
  }

  calculateCleanlinessScore(cleanliness, room) {
    // Assume rooms have cleanliness ratings
    const roomCleanliness = room.cleanliness || 'Moderate';

    const compatibilityMatrix = {
      'Very Clean': { 'Very Clean': 95, 'Moderate': 80, 'Relaxed': 60 },
      'Moderate': { 'Very Clean': 85, 'Moderate': 90, 'Relaxed': 75 },
      'Relaxed': { 'Very Clean': 70, 'Moderate': 80, 'Relaxed': 95 }
    };

    return compatibilityMatrix[cleanliness]?.[roomCleanliness] || 75;
  }

  calculateSocialScore(socialLevel, room) {
    const sharedRooms = room.capacity > 1;

    switch (socialLevel) {
      case 'Introvert':
        return sharedRooms ? 70 : 90;
      case 'Ambivert':
        return 85;
      case 'Extrovert':
        return sharedRooms ? 90 : 75;
      default:
        return 80;
    }
  }

  calculateRoomTypeScore(roomType, room) {
    const roomTypeMapping = {
      'Single': room.capacity === 1 ? 95 : 60,
      'Shared': room.capacity > 1 ? 90 : 70,
      'Suite': room.capacity >= 3 ? 95 : 75
    };

    return roomTypeMapping[roomType] || 80;
  }

  calculateAmenitiesScore(preferredAmenities, room) {
    if (!preferredAmenities.length) return 80;

    const roomAmenities = room.amenities || [];
    const matchedAmenities = preferredAmenities.filter(amenity =>
      roomAmenities.includes(amenity)
    );

    const matchRatio = matchedAmenities.length / preferredAmenities.length;
    return Math.round(matchRatio * 100);
  }

  calculateBudgetScore(budget, room) {
    const roomPrice = room.price || 0;
    const budgetRanges = {
      'Budget': roomPrice <= 5000 ? 90 : 60,
      'Standard': roomPrice > 5000 && roomPrice <= 10000 ? 90 : 70,
      'Premium': roomPrice > 10000 ? 90 : 75
    };

    return budgetRanges[budget] || 80;
  }

  calculateLocationScore(location, room) {
    const locationMapping = {
      'Near Entrance': room.location === 'Near Entrance' ? 95 : 70,
      'Central': room.location === 'Central' ? 95 : 75,
      'Quiet Area': room.location === 'Quiet Area' ? 95 : 70,
      'Near Facilities': room.location === 'Near Facilities' ? 95 : 75
    };

    return locationMapping[location] || 80;
  }

  /**
   * Get room recommendations for a student
   * @param {string} studentId - Student ID
   * @param {Array} availableRooms - Array of available room objects
   * @param {number} limit - Number of recommendations to return
   * @returns {Array} Sorted array of room recommendations with scores
   */
  async getRecommendations(studentId, availableRooms, limit = 5) {
    try {
      const student = await User.findById(studentId);
      if (!student) {
        throw new Error('Student not found');
      }

      const recommendations = availableRooms.map(room => ({
        room,
        score: this.calculateCompatibilityScore(student, room),
        reasons: this.generateRecommendationReasons(student, room)
      }));

      // Sort by compatibility score (descending)
      recommendations.sort((a, b) => b.score - a.score);

      return recommendations.slice(0, limit);
    } catch (error) {
      console.error('Error generating room recommendations:', error);
      return [];
    }
  }

  /**
   * Generate human-readable reasons for a recommendation
   * @param {Object} student - Student object
   * @param {Object} room - Room object
   * @returns {Array} Array of recommendation reasons
   */
  generateRecommendationReasons(student, room) {
    const reasons = [];
    const prefs = student.preferences || {};

    if (prefs.studyHabits === 'Early Bird' && room.location === 'Quiet Area') {
      reasons.push('Perfect for early birds with quiet surroundings');
    }

    if (prefs.noiseTolerance === 'Very Quiet' && room.location === 'Quiet Area') {
      reasons.push('Ideal quiet environment for focused study');
    }

    if (prefs.socialLevel === 'Extrovert' && room.capacity > 1) {
      reasons.push('Great for social students who enjoy shared living');
    }

    if (prefs.roomType === 'Single' && room.capacity === 1) {
      reasons.push('Matches your preference for private accommodation');
    }

    const matchedAmenities = (prefs.amenities || []).filter(amenity =>
      (room.amenities || []).includes(amenity)
    );

    if (matchedAmenities.length > 0) {
      reasons.push(`Includes your preferred amenities: ${matchedAmenities.join(', ')}`);
    }

    if (reasons.length === 0) {
      reasons.push('Good overall match based on your preferences');
    }

    return reasons;
  }

  /**
   * Find best roommate matches for a student
   * @param {string} studentId - Student ID
   * @param {Array} potentialRoommates - Array of potential roommate user objects
   * @param {number} limit - Number of matches to return
   * @returns {Array} Array of roommate compatibility matches
   */
  async findRoommateMatches(studentId, potentialRoommates, limit = 3) {
    try {
      const student = await User.findById(studentId);
      if (!student) {
        throw new Error('Student not found');
      }

      const matches = potentialRoommates.map(roommate => ({
        roommate,
        compatibilityScore: this.calculateRoommateCompatibility(student, roommate),
        sharedInterests: this.findSharedInterests(student, roommate)
      }));

      matches.sort((a, b) => b.compatibilityScore - a.compatibilityScore);

      return matches.slice(0, limit);
    } catch (error) {
      console.error('Error finding roommate matches:', error);
      return [];
    }
  }

  /**
   * Calculate compatibility between two students as roommates
   * @param {Object} student1 - First student
   * @param {Object} student2 - Second student
   * @returns {number} Compatibility score (0-100)
   */
  calculateRoommateCompatibility(student1, student2) {
    let score = 0;
    const prefs1 = student1.preferences || {};
    const prefs2 = student2.preferences || {};

    // Study habits compatibility
    if (prefs1.studyHabits === prefs2.studyHabits) score += 25;
    else if (prefs1.studyHabits === 'Flexible' || prefs2.studyHabits === 'Flexible') score += 20;
    else score += 10;

    // Noise tolerance compatibility
    if (prefs1.noiseTolerance === prefs2.noiseTolerance) score += 20;
    else if (Math.abs(['Very Quiet', 'Moderate', 'Social'].indexOf(prefs1.noiseTolerance) -
                      ['Very Quiet', 'Moderate', 'Social'].indexOf(prefs2.noiseTolerance)) === 1) score += 15;
    else score += 5;

    // Cleanliness compatibility
    if (prefs1.cleanliness === prefs2.cleanliness) score += 15;
    else score += 10;

    // Social level compatibility
    if (prefs1.socialLevel === prefs2.socialLevel) score += 15;
    else score += 10;

    // Amenity preferences overlap
    const amenities1 = new Set(prefs1.amenities || []);
    const amenities2 = new Set(prefs2.amenities || []);
    const commonAmenities = new Set([...amenities1].filter(x => amenities2.has(x)));
    score += (commonAmenities.size / Math.max(amenities1.size || 1, amenities2.size || 1)) * 25;

    return Math.round(Math.max(0, Math.min(100, score)));
  }

  /**
   * Find shared interests between two students
   * @param {Object} student1 - First student
   * @param {Object} student2 - Second student
   * @returns {Array} Array of shared interests
   */
  findSharedInterests(student1, student2) {
    const interests = [];
    const prefs1 = student1.preferences || {};
    const prefs2 = student2.preferences || {};

    if (prefs1.studyHabits === prefs2.studyHabits) {
      interests.push(`Similar study habits (${prefs1.studyHabits})`);
    }

    if (prefs1.noiseTolerance === prefs2.noiseTolerance) {
      interests.push(`Compatible noise preferences (${prefs1.noiseTolerance})`);
    }

    if (prefs1.cleanliness === prefs2.cleanliness) {
      interests.push(`Matching cleanliness standards (${prefs1.cleanliness})`);
    }

    if (prefs1.socialLevel === prefs2.socialLevel) {
      interests.push(`Similar social preferences (${prefs1.socialLevel})`);
    }

    const commonAmenities = (prefs1.amenities || []).filter(amenity =>
      (prefs2.amenities || []).includes(amenity)
    );

    if (commonAmenities.length > 0) {
      interests.push(`Shared amenity preferences: ${commonAmenities.join(', ')}`);
    }

    return interests;
  }
}

module.exports = new RoomRecommendationEngine();
