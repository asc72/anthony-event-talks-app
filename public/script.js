document.addEventListener('DOMContentLoaded', () => {
    const scheduleContainer = document.getElementById('schedule');
    const searchInput = document.getElementById('categorySearch');
    let allTalks = [];

    // Configuration
    const startTime = "10:00";
    const talkDuration = 60; // minutes
    const transitionTime = 10; // minutes
    const lunchDuration = 60; // minutes
    const lunchAfterTalk = 3;

    // Helper: Add minutes to time string (HH:MM)
    function addMinutes(timeStr, minutes) {
        let [hours, mins] = timeStr.split(':').map(Number);
        mins += minutes;
        while (mins >= 60) {
            mins -= 60;
            hours += 1;
        }
        const h = hours.toString().padStart(2, '0');
        const m = mins.toString().padStart(2, '0');
        return `${h}:${m}`;
    }

    // Calculate Schedule
    function calculateSchedule(talks) {
        let currentTime = startTime;
        const schedule = [];

        talks.forEach((talk, index) => {
            const talkStart = currentTime;
            const talkEnd = addMinutes(talkStart, talkDuration);
            
            schedule.push({
                type: 'talk',
                start: talkStart,
                end: talkEnd,
                ...talk
            });

            currentTime = talkEnd;

            // Add Lunch
            if (index + 1 === lunchAfterTalk) {
                const lunchStart = currentTime;
                const lunchEnd = addMinutes(lunchStart, lunchDuration);
                schedule.push({
                    type: 'lunch',
                    start: lunchStart,
                    end: lunchEnd,
                    title: 'Lunch Break',
                    description: 'Recharge and network with fellow attendees.'
                });
                currentTime = lunchEnd;
            } else if (index < talks.length - 1) {
                // Add Transition
                currentTime = addMinutes(currentTime, transitionTime);
            }
        });

        return schedule;
    }

    // Render Schedule
    function renderSchedule(schedule, filter = '') {
        scheduleContainer.innerHTML = '';
        
        const filteredSchedule = schedule.filter(item => {
            if (item.type === 'lunch') return true; // Always show lunch
            if (!filter) return true;
            return item.categories.some(cat => 
                cat.toLowerCase().includes(filter.toLowerCase())
            );
        });

        if (filteredSchedule.length === 0) {
            scheduleContainer.innerHTML = '<div class="no-results">No talks found for this category.</div>';
            return;
        }

        filteredSchedule.forEach(item => {
            const card = document.createElement('div');
            card.className = `card ${item.type}`;
            
            const speakersHtml = item.speakers ? `<p class="speakers">By ${item.speakers.join(' & ')}</p>` : '';
            const categoriesHtml = item.categories ? 
                `<div class="categories">${item.categories.map(c => `<span class="category-tag">${c}</span>`).join('')}</div>` : '';

            card.innerHTML = `
                <div class="time-slot">${item.start} - ${item.end}</div>
                <h3>${item.title}</h3>
                ${speakersHtml}
                <p class="description">${item.description}</p>
                ${categoriesHtml}
            `;
            
            scheduleContainer.appendChild(card);
        });
    }

    // Fetch and Initialize
    fetch('/api/talks')
        .then(res => res.json())
        .then(data => {
            allTalks = data;
            const fullSchedule = calculateSchedule(allTalks);
            
            // Initial render
            renderSchedule(fullSchedule);

            // Search/Filter listener
            searchInput.addEventListener('input', (e) => {
                renderSchedule(fullSchedule, e.target.value);
            });
        })
        .catch(err => {
            console.error('Error fetching talks:', err);
            scheduleContainer.innerHTML = '<div class="error">Failed to load schedule. Please try again later.</div>';
        });
});
