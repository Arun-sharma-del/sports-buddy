// ===================================
// SPORTS BUDDY - MAIN FUNCTIONS (SUPABASE)
// ===================================

import { supabase } from './supabase-config.js';

// ===================================
// 1. AUTHENTICATION FUNCTIONS
// ===================================

/**
 * Register a new user
 * @param {Object} userData - User registration data
 * @returns {Promise<Object>} Registration result
 */
export async function registerUser(userData) {
    try {
        // Sign up with Supabase Auth
        const { data: authData, error: authError } = await supabase.auth.signUp({
            email: userData.email,
            password: userData.password,
            options: {
                data: {
                    full_name: userData.fullName
                }
            }
        });

        if (authError) throw authError;

        // Insert user profile data
        const { error: profileError } = await supabase
            .from('users')
            .insert([{
                id: authData.user.id,
                full_name: userData.fullName,
                email: userData.email,
                phone: userData.phone || '',
                city: userData.city || '',
                area: userData.area || '',
                role: 'user'
            }]);

        if (profileError) throw profileError;

        return { success: true, user: authData.user };
    } catch (error) {
        return { success: false, error: error };
    }
}

/**
 * Login user
 * @param {string} email - User email
 * @param {string} password - User password
 * @returns {Promise<Object>} Login result
 */
export async function loginUser(email, password) {
    try {
        const { data, error } = await supabase.auth.signInWithPassword({
            email: email,
            password: password
        });

        if (error) throw error;

        // Get user profile data
        const { data: userData, error: userError } = await supabase
            .from('users')
            .select('*')
            .eq('id', data.user.id)
            .single();

        if (userError) throw userError;

        return {
            success: true,
            user: data.user,
            userData: userData
        };
    } catch (error) {
        return { success: false, error: error };
    }
}

/**
 * Logout current user
 * @returns {Promise<boolean>} Success status
 */
export async function logoutUser() {
    try {
        const { error } = await supabase.auth.signOut();
        if (error) throw error;
        return true;
    } catch (error) {
        console.error('Logout error:', error);
        return false;
    }
}

/**
 * Check if user is authenticated
 * @param {Function} callback - Callback function with user data
 */
export function checkAuth(callback) {
    // Get initial session
    supabase.auth.getSession().then(async ({ data: { session } }) => {
        if (session) {
            const { data: userData } = await supabase
                .from('users')
                .select('*')
                .eq('id', session.user.id)
                .single();

            callback({
                authenticated: true,
                user: session.user,
                userData: userData
            });
        } else {
            callback({ authenticated: false });
        }
    });

    // Listen for auth changes
    supabase.auth.onAuthStateChange(async (event, session) => {
        if (session) {
            const { data: userData } = await supabase
                .from('users')
                .select('*')
                .eq('id', session.user.id)
                .single();

            callback({
                authenticated: true,
                user: session.user,
                userData: userData
            });
        } else {
            callback({ authenticated: false });
        }
    });
}

/**
 * Get current user
 * @returns {Promise<Object|null>} Current user object
 */
export async function getCurrentUser() {
    const { data: { user } } = await supabase.auth.getUser();
    return user;
}

// ===================================
// 2. DATABASE FUNCTIONS - SPORTS EVENTS
// ===================================

/**
 * Create a new sports event
 * @param {Object} eventData - Event data
 * @returns {Promise<Object>} Created event
 */
export async function createEvent(eventData) {
    try {
        const user = await getCurrentUser();
        if (!user) throw new Error('User not authenticated');

        const { data, error } = await supabase
            .from('sports')
            .insert([{
                ...eventData,
                user_id: user.id,
                user_email: user.email
            }])
            .select();

        if (error) throw error;

        return { success: true, event: data[0] };
    } catch (error) {
        return { success: false, error };
    }
}

/**
 * Get all events for current user
 * @returns {Promise<Array>} Array of events
 */
export async function getUserEvents() {
    try {
        const user = await getCurrentUser();
        if (!user) throw new Error('User not authenticated');

        const { data, error } = await supabase
            .from('sports')
            .select('*')
            .eq('user_id', user.id)
            .order('created_at', { ascending: false });

        if (error) throw error;

        return { success: true, events: data };
    } catch (error) {
        return { success: false, error };
    }
}

/**
 * Get all events (admin only)
 * @returns {Promise<Array>} Array of all events
 */
export async function getAllEvents() {
    try {
        const { data, error } = await supabase
            .from('sports')
            .select('*')
            .order('created_at', { ascending: false });

        if (error) throw error;

        return { success: true, events: data };
    } catch (error) {
        return { success: false, error };
    }
}

/**
 * Get single event by ID
 * @param {string} eventId - Event ID
 * @returns {Promise<Object>} Event data
 */
export async function getEvent(eventId) {
    try {
        const { data, error } = await supabase
            .from('sports')
            .select('*')
            .eq('id', eventId)
            .single();

        if (error) throw error;

        return { success: true, event: data };
    } catch (error) {
        return { success: false, error };
    }
}

/**
 * Update an event
 * @param {string} eventId - Event ID
 * @param {Object} updateData - Data to update
 * @returns {Promise<Object>} Update result
 */
export async function updateEvent(eventId, updateData) {
    try {
        const { data, error } = await supabase
            .from('sports')
            .update({
                ...updateData,
                updated_at: new Date().toISOString()
            })
            .eq('id', eventId)
            .select();

        if (error) throw error;

        return { success: true, event: data[0] };
    } catch (error) {
        return { success: false, error };
    }
}

/**
 * Delete an event
 * @param {string} eventId - Event ID
 * @returns {Promise<Object>} Delete result
 */
export async function deleteEvent(eventId) {
    try {
        const { error } = await supabase
            .from('sports')
            .delete()
            .eq('id', eventId);

        if (error) throw error;

        return { success: true };
    } catch (error) {
        return { success: false, error };
    }
}

// ===================================
// 3. DATABASE FUNCTIONS - CATEGORIES
// ===================================

/**
 * Get all categories
 * @returns {Promise<Array>} Array of categories
 */
export async function getCategories() {
    try {
        const { data, error } = await supabase
            .from('categories')
            .select('*')
            .order('name');

        if (error) throw error;

        return { success: true, categories: data };
    } catch (error) {
        return { success: false, error };
    }
}

/**
 * Create a category (admin only)
 * @param {Object} categoryData - Category data
 * @returns {Promise<Object>} Created category
 */
export async function createCategory(categoryData) {
    try {
        const { data, error } = await supabase
            .from('categories')
            .insert([categoryData])
            .select();

        if (error) throw error;

        return { success: true, category: data[0] };
    } catch (error) {
        return { success: false, error };
    }
}

/**
 * Update a category (admin only)
 * @param {string} categoryId - Category ID
 * @param {Object} updateData - Data to update
 * @returns {Promise<Object>} Update result
 */
export async function updateCategory(categoryId, updateData) {
    try {
        const { data, error } = await supabase
            .from('categories')
            .update({
                ...updateData,
                updated_at: new Date().toISOString()
            })
            .eq('id', categoryId)
            .select();

        if (error) throw error;

        return { success: true, category: data[0] };
    } catch (error) {
        return { success: false, error };
    }
}

/**
 * Delete a category (admin only)
 * @param {string} categoryId - Category ID
 * @returns {Promise<Object>} Delete result
 */
export async function deleteCategory(categoryId) {
    try {
        const { error } = await supabase
            .from('categories')
            .delete()
            .eq('id', categoryId);

        if (error) throw error;

        return { success: true };
    } catch (error) {
        return { success: false, error };
    }
}

// ===================================
// 4. DATABASE FUNCTIONS - CITIES
// ===================================

/**
 * Get all cities
 * @returns {Promise<Array>} Array of cities
 */
export async function getCities() {
    try {
        const { data, error } = await supabase
            .from('cities')
            .select('*')
            .order('name');

        if (error) throw error;

        return { success: true, cities: data };
    } catch (error) {
        return { success: false, error };
    }
}

/**
 * Create a city (admin only)
 * @param {Object} cityData - City data
 * @returns {Promise<Object>} Created city
 */
export async function createCity(cityData) {
    try {
        const { data, error } = await supabase
            .from('cities')
            .insert([cityData])
            .select();

        if (error) throw error;

        return { success: true, city: data[0] };
    } catch (error) {
        return { success: false, error };
    }
}

/**
 * Update a city (admin only)
 * @param {string} cityId - City ID
 * @param {Object} updateData - Data to update
 * @returns {Promise<Object>} Update result
 */
export async function updateCity(cityId, updateData) {
    try {
        const { data, error } = await supabase
            .from('cities')
            .update({
                ...updateData,
                updated_at: new Date().toISOString()
            })
            .eq('id', cityId)
            .select();

        if (error) throw error;

        return { success: true, city: data[0] };
    } catch (error) {
        return { success: false, error };
    }
}

/**
 * Delete a city (admin only)
 * @param {string} cityId - City ID
 * @returns {Promise<Object>} Delete result
 */
export async function deleteCity(cityId) {
    try {
        const { error } = await supabase
            .from('cities')
            .delete()
            .eq('id', cityId);

        if (error) throw error;

        return { success: true };
    } catch (error) {
        return { success: false, error };
    }
}

// ===================================
// 5. DATABASE FUNCTIONS - AREAS
// ===================================

/**
 * Get all areas
 * @returns {Promise<Array>} Array of areas
 */
export async function getAreas() {
    try {
        const { data, error } = await supabase
            .from('areas')
            .select('*')
            .order('name');

        if (error) throw error;

        return { success: true, areas: data };
    } catch (error) {
        return { success: false, error };
    }
}

/**
 * Get areas by city ID
 * @param {string} cityId - City ID
 * @returns {Promise<Array>} Array of areas in that city
 */
export async function getAreasByCity(cityId) {
    try {
        const { data, error } = await supabase
            .from('areas')
            .select('*')
            .eq('city_id', cityId)
            .order('name');

        if (error) throw error;

        return { success: true, areas: data };
    } catch (error) {
        return { success: false, error };
    }
}

/**
 * Create an area (admin only)
 * @param {Object} areaData - Area data
 * @returns {Promise<Object>} Created area
 */
export async function createArea(areaData) {
    try {
        const { data, error } = await supabase
            .from('areas')
            .insert([areaData])
            .select();

        if (error) throw error;

        return { success: true, area: data[0] };
    } catch (error) {
        return { success: false, error };
    }
}

/**
 * Update an area (admin only)
 * @param {string} areaId - Area ID
 * @param {Object} updateData - Data to update
 * @returns {Promise<Object>} Update result
 */
export async function updateArea(areaId, updateData) {
    try {
        const { data, error } = await supabase
            .from('areas')
            .update({
                ...updateData,
                updated_at: new Date().toISOString()
            })
            .eq('id', areaId)
            .select();

        if (error) throw error;

        return { success: true, area: data[0] };
    } catch (error) {
        return { success: false, error };
    }
}

/**
 * Delete an area (admin only)
 * @param {string} areaId - Area ID
 * @returns {Promise<Object>} Delete result
 */
export async function deleteArea(areaId) {
    try {
        const { error } = await supabase
            .from('areas')
            .delete()
            .eq('id', areaId);

        if (error) throw error;

        return { success: true };
    } catch (error) {
        return { success: false, error };
    }
}

// ===================================
// 6. UTILITY FUNCTIONS
// ===================================

/**
 * Format date to readable string
 */
export function formatDate(dateString) {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric'
    });
}

/**
 * Format time to readable string
 */
export function formatTime(timeString) {
    if (!timeString) return '';
    const [hours, minutes] = timeString.split(':');
    const hour = parseInt(hours);
    const ampm = hour >= 12 ? 'PM' : 'AM';
    const hour12 = hour % 12 || 12;
    return `${hour12}:${minutes} ${ampm}`;
}

/**
 * Check if date is in the future
 */
export function isFutureDate(dateString, timeString) {
    const eventDate = new Date(`${dateString}T${timeString}`);
    const now = new Date();
    return eventDate > now;
}

/**
 * Get error message from Supabase error
 */
export function getErrorMessage(error) {
    if (!error) return 'An error occurred';
    
    if (error.message) {
        if (error.message.includes('Invalid login credentials')) {
            return 'Invalid email or password!';
        }
        if (error.message.includes('User already registered')) {
            return 'This email is already registered!';
        }
        if (error.message.includes('Email not confirmed')) {
            return 'Please confirm your email address!';
        }
        return error.message;
    }
    
    return 'An error occurred. Please try again.';
}

/**
 * Show loading spinner
 */
export function showLoading(element) {
    element.innerHTML = '<div class="spinner"></div>';
}

/**
 * Hide loading spinner
 */
export function hideLoading(element) {
    const spinner = element.querySelector('.spinner');
    if (spinner) {
        spinner.remove();
    }
}

/**
 * Display error message
 */
export function showError(element, message) {
    element.textContent = message;
    element.className = 'error-message';
    element.style.display = 'block';
}

/**
 * Display success message
 */
export function showSuccess(element, message) {
    element.textContent = message;
    element.className = 'success-message';
    element.style.display = 'block';
}

/**
 * Clear message
 */
export function clearMessage(element) {
    element.textContent = '';
    element.style.display = 'none';
}

/**
 * Validate email format
 */
export function isValidEmail(email) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
}

/**
 * Validate password strength
 */
export function validatePassword(password) {
    const minLength = 6;
    const hasUpperCase = /[A-Z]/.test(password);
    const hasLowerCase = /[a-z]/.test(password);
    const hasNumber = /[0-9]/.test(password);

    return {
        valid: password.length >= minLength,
        minLength: password.length >= minLength,
        hasUpperCase,
        hasLowerCase,
        hasNumber,
        strength: password.length >= 8 && hasUpperCase && hasLowerCase && hasNumber ? 'strong' : 
                  password.length >= 6 ? 'medium' : 'weak'
    };
}

// Export all functions
export default {
    registerUser,
    loginUser,
    logoutUser,
    checkAuth,
    getCurrentUser,
    createEvent,
    getUserEvents,
    getAllEvents,
    getEvent,
    updateEvent,
    deleteEvent,
    getCategories,
    createCategory,
    updateCategory,
    deleteCategory,
    getCities,
    createCity,
    updateCity,
    deleteCity,
    getAreas,
    getAreasByCity,
    createArea,
    updateArea,
    deleteArea,
    formatDate,
    formatTime,
    isFutureDate,
    getErrorMessage,
    showLoading,
    hideLoading,
    showError,
    showSuccess,
    clearMessage,
    isValidEmail,
    validatePassword
};