/**
 * CV Data Store
 * Central state management with localStorage persistence and change events
 */
const CVStore = (() => {
    const STORAGE_KEY = 'careerforge_cv_data';

    const defaultData = {
        personal: {
            fullName: '', title: '', email: '', phone: '',
            location: '', website: '', linkedin: '', github: '', summary: ''
        },
        experience: [],
        education: [],
        skills: { technical: [], soft: [], tools: [] },
        projects: [],
        languages: [],
        certifications: [],
        meta: { template: 'minimal', lastSaved: null }
    };

    let data = JSON.parse(JSON.stringify(defaultData));
    let listeners = [];

    function load() {
        try {
            const saved = localStorage.getItem(STORAGE_KEY);
            if (saved) {
                const parsed = JSON.parse(saved);
                data = mergeDeep(JSON.parse(JSON.stringify(defaultData)), parsed);
            }
        } catch (e) {
            console.warn('Failed to load saved data', e);
        }
    }

    function save() {
        data.meta.lastSaved = new Date().toISOString();
        localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    }

    function get(path) {
        if (!path) return data;
        return path.split('.').reduce((obj, key) => obj?.[key], data);
    }

    function set(path, value) {
        const keys = path.split('.');
        let obj = data;
        for (let i = 0; i < keys.length - 1; i++) {
            if (!(keys[i] in obj)) obj[keys[i]] = {};
            obj = obj[keys[i]];
        }
        obj[keys[keys.length - 1]] = value;
        save();
        notify();
    }

    function addEntry(section, entry) {
        if (!data[section]) data[section] = [];
        entry.id = Date.now().toString(36) + Math.random().toString(36).substr(2, 4);
        data[section].push(entry);
        save();
        notify();
        return entry.id;
    }

    function updateEntry(section, id, updates) {
        const arr = data[section];
        if (!arr) return;
        const idx = arr.findIndex(e => e.id === id);
        if (idx !== -1) {
            Object.assign(arr[idx], updates);
            save();
            notify();
        }
    }

    function removeEntry(section, id) {
        if (!data[section]) return;
        data[section] = data[section].filter(e => e.id !== id);
        save();
        notify();
    }

    function importData(json) {
        try {
            const parsed = typeof json === 'string' ? JSON.parse(json) : json;
            data = mergeDeep(JSON.parse(JSON.stringify(defaultData)), parsed);
            save();
            notify();
            return true;
        } catch (e) {
            console.error('Import failed', e);
            return false;
        }
    }

    function exportData() {
        return JSON.stringify(data, null, 2);
    }

    function reset() {
        data = JSON.parse(JSON.stringify(defaultData));
        save();
        notify();
    }

    function onChange(fn) { listeners.push(fn); }
    function notify() { listeners.forEach(fn => fn(data)); }

    function mergeDeep(target, source) {
        for (const key in source) {
            if (source[key] && typeof source[key] === 'object' && !Array.isArray(source[key])) {
                if (!target[key]) target[key] = {};
                mergeDeep(target[key], source[key]);
            } else {
                target[key] = source[key];
            }
        }
        return target;
    }

    load();

    return { get, set, addEntry, updateEntry, removeEntry, importData, exportData, reset, onChange };
})();
