import { database } from './firebase-config.js';
import { ref, onValue } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-database.js";

// DOM Elements
const elements = {
    hr: document.getElementById('hrValue'),
    spo2: document.getElementById('spo2Value'),
    temp: document.getElementById('tempValue'),
    bp: document.getElementById('bpValue'),
    bpLabel: document.getElementById('bpLabel'),
    lastSync: document.getElementById('lastSync')
};

// Motion Chart Context
const ctx = document.getElementById('motionChart').getContext('2d');
const MAX_POINTS = 50; // Keep last 50 points for the waveform

// Initialize Chart
const motionChart = new Chart(ctx, {
    type: 'line',
    data: {
        labels: [],
        datasets: [
            {
                label: 'X-Axis',
                data: [],
                borderColor: '#ef4444', // Red
                borderWidth: 2,
                fill: false,
                tension: 0.4,
                pointRadius: 0
            },
            {
                label: 'Y-Axis',
                data: [],
                borderColor: '#22c55e', // Green
                borderWidth: 2,
                fill: false,
                tension: 0.4,
                pointRadius: 0
            },
            {
                label: 'Z-Axis',
                data: [],
                borderColor: '#3b82f6', // Blue
                borderWidth: 2,
                fill: false,
                tension: 0.4,
                pointRadius: 0
            }
        ]
    },
    options: {
        responsive: true,
        maintainAspectRatio: false,
        animation: false, // Disable animation for performance on high-rate updates
        interaction: { mode: 'index', intersect: false },
        plugins: { legend: { position: 'top' } },
        scales: {
            x: { display: false }, // Hide time axis for clean wave look
            y: { min: -20, max: 20 } // Approximate G-force range in m/s^2
        }
    }
});

function updateDashboard(data) {
    if (!data) return;

    // 1. Update Text Metrics
    if (data.heartRate !== undefined) elements.hr.textContent = data.heartRate;
    if (data.spo2 !== undefined) elements.spo2.textContent = data.spo2;
    if (data.temperature !== undefined) elements.temp.textContent = data.temperature;

    // Blood Pressure
    if (data.systolic !== undefined && data.diastolic !== undefined) {
        elements.bp.textContent = `${data.systolic}/${data.diastolic}`;

        // Status Logic
        if (data.systolic >= 140) {
            elements.bpLabel.textContent = 'High';
            elements.bpLabel.className = 'mt-2 text-xs font-semibold text-red-600';
        } else if (data.systolic >= 120) {
            elements.bpLabel.textContent = 'Elevated';
            elements.bpLabel.className = 'mt-2 text-xs font-semibold text-amber-600';
        } else {
            elements.bpLabel.textContent = 'Normal';
            elements.bpLabel.className = 'mt-2 text-xs font-semibold text-green-600';
        }
    }

    // Timestamp
    const now = new Date();
    elements.lastSync.textContent = now.toLocaleTimeString();

    // 2. Update Motion Waveform
    if (data.accel_x !== undefined) {
        const timeLabel = now.getSeconds();

        // Add new data
        motionChart.data.labels.push(timeLabel);
        motionChart.data.datasets[0].data.push(data.accel_x);
        motionChart.data.datasets[1].data.push(data.accel_y);
        motionChart.data.datasets[2].data.push(data.accel_z);

        // Remove old data to keep chart moving
        if (motionChart.data.labels.length > MAX_POINTS) {
            motionChart.data.labels.shift();
            motionChart.data.datasets[0].data.shift();
            motionChart.data.datasets[1].data.shift();
            motionChart.data.datasets[2].data.shift();
        }

        motionChart.update();
    }

    console.log("Updated Dashboard:", data);
}

// Listen to Firebase
const sensorRef = ref(database, 'sensor_data');
onValue(sensorRef, (snapshot) => {
    const data = snapshot.val();
    updateDashboard(data);
}, (error) => {
    console.error("Firebase Error:", error);
});
