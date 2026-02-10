/* =============================================
   Life Band – Data Storage & Mock Data Engine
   localStorage management + health data generation
   ============================================= */

const MockData = (() => {

  // ---- Utility helpers ----
  function rand(min, max) { return Math.floor(Math.random() * (max - min + 1)) + min; }
  function randFloat(min, max) { return +(Math.random() * (max - min) + min).toFixed(1); }
  function pick(arr) { return arr[rand(0, arr.length - 1)]; }

  // ---- Date helpers ----
  function daysAgo(n) {
    const d = new Date();
    d.setDate(d.getDate() - n);
    return d;
  }

  function formatDate(d) {
    return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  }

  function formatTime(d) {
    return d.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
  }

  // ---- Generate Health Readings for N days ----
  function generateHealthReadings(days = 7) {
    const readings = [];
    for (let i = days - 1; i >= 0; i--) {
      const date = daysAgo(i);
      const count = rand(5, 10);
      for (let j = 0; j < count; j++) {
        const hour = 7 + Math.floor((j / count) * 15);
        const ts = new Date(date);
        ts.setHours(hour, rand(0, 59));
        readings.push({
          id: `r-${i}-${j}`,
          timestamp: ts.toISOString(),
          date: formatDate(ts),
          time: formatTime(ts),
          stressLevel: rand(20, 95),
          heartRate: rand(58, 110),
          systolic: rand(105, 155),
          diastolic: rand(60, 100),
          spo2: rand(94, 100),
          temperature: randFloat(97.0, 99.5),
          status: null
        });
      }
    }
    // Assign status based on thresholds
    readings.forEach(r => {
      if (r.stressLevel >= 80 || r.systolic >= 145) r.status = 'critical';
      else if (r.stressLevel >= 60 || r.systolic >= 130) r.status = 'warning';
      else r.status = 'normal';
    });
    return readings;
  }

  // ---- Aggregate daily averages ----
  function getDailyAverages(readings) {
    const map = {};
    readings.forEach(r => {
      if (!map[r.date]) map[r.date] = { stress: [], hr: [], sys: [], dia: [], spo2: [], temp: [] };
      map[r.date].stress.push(r.stressLevel);
      map[r.date].hr.push(r.heartRate);
      map[r.date].sys.push(r.systolic);
      map[r.date].dia.push(r.diastolic);
      map[r.date].spo2.push(r.spo2);
      map[r.date].temp.push(r.temperature);
    });
    const avg = arr => +(arr.reduce((a, b) => a + b, 0) / arr.length).toFixed(1);
    return Object.entries(map).map(([date, d]) => ({
      date,
      stress: avg(d.stress),
      heartRate: avg(d.hr),
      systolic: avg(d.sys),
      diastolic: avg(d.dia),
      spo2: avg(d.spo2),
      temperature: avg(d.temp)
    }));
  }

  // ---- Current snapshot (latest reading) ----
  function getCurrentSnapshot(readings) {
    if (!readings.length) return null;
    const latest = readings[readings.length - 1];
    return {
      stressLevel: latest.stressLevel,
      heartRate: latest.heartRate,
      systolic: latest.systolic,
      diastolic: latest.diastolic,
      spo2: latest.spo2,
      temperature: latest.temperature,
      status: latest.status,
      lastUpdated: latest.time
    };
  }

  // ---- Mock Doctors ----
  const doctors = [
    { id: 1, name: 'Dr. Sarah Mitchell', specialty: 'Cardiologist', rating: 4.9, reviews: 312, location: 'Downtown Medical Center', distance: '1.2 mi', available: true, avatar: 'SM', experience: '15 years', phone: '+1 (555) 234-0011' },
    { id: 2, name: 'Dr. James Patel', specialty: 'Stress & Anxiety Specialist', rating: 4.8, reviews: 278, location: 'Wellness Clinic East', distance: '2.5 mi', available: true, avatar: 'JP', experience: '12 years', phone: '+1 (555) 234-0022' },
    { id: 3, name: 'Dr. Emily Chen', specialty: 'General Practitioner', rating: 4.7, reviews: 456, location: 'City Health Hub', distance: '0.8 mi', available: false, avatar: 'EC', experience: '10 years', phone: '+1 (555) 234-0033' },
    { id: 4, name: 'Dr. Robert Okafor', specialty: 'Neurologist', rating: 4.9, reviews: 189, location: 'NeuroHealth Institute', distance: '3.1 mi', available: true, avatar: 'RO', experience: '20 years', phone: '+1 (555) 234-0044' },
    { id: 5, name: 'Dr. Priya Sharma', specialty: 'Psychologist', rating: 4.6, reviews: 341, location: 'MindWell Therapy', distance: '1.7 mi', available: true, avatar: 'PS', experience: '8 years', phone: '+1 (555) 234-0055' },
    { id: 6, name: 'Dr. Michael Torres', specialty: 'Internal Medicine', rating: 4.8, reviews: 267, location: 'Metro Hospital', distance: '4.0 mi', available: true, avatar: 'MT', experience: '18 years', phone: '+1 (555) 234-0066' }
  ];

  // ---- Mock Employees (Corporate) ----
  const employees = [
    { id: 'E001', name: 'Alice Johnson', department: 'Engineering', stress: 42, status: 'normal', bp: '118/76', lastSync: '2 min ago', avatar: 'AJ' },
    { id: 'E002', name: 'Bob Williams', department: 'Marketing', stress: 78, status: 'warning', bp: '138/88', lastSync: '5 min ago', avatar: 'BW' },
    { id: 'E003', name: 'Clara Davis', department: 'Sales', stress: 91, status: 'critical', bp: '152/96', lastSync: '1 min ago', avatar: 'CD' },
    { id: 'E004', name: 'David Kim', department: 'HR', stress: 35, status: 'normal', bp: '122/80', lastSync: '8 min ago', avatar: 'DK' },
    { id: 'E005', name: 'Emma Brown', department: 'Finance', stress: 65, status: 'warning', bp: '132/84', lastSync: '3 min ago', avatar: 'EB' },
    { id: 'E006', name: 'Frank Lopez', department: 'Engineering', stress: 29, status: 'normal', bp: '115/72', lastSync: '12 min ago', avatar: 'FL' },
    { id: 'E007', name: 'Grace Park', department: 'Operations', stress: 88, status: 'critical', bp: '148/94', lastSync: '1 min ago', avatar: 'GP' },
    { id: 'E008', name: 'Henry Nguyen', department: 'Sales', stress: 55, status: 'normal', bp: '126/82', lastSync: '7 min ago', avatar: 'HN' },
    { id: 'E009', name: 'Isabella Martinez', department: 'Design', stress: 47, status: 'normal', bp: '120/78', lastSync: '4 min ago', avatar: 'IM' },
    { id: 'E010', name: 'Jack Thompson', department: 'Finance', stress: 72, status: 'warning', bp: '136/86', lastSync: '6 min ago', avatar: 'JT' }
  ];

  // ---- Mock Alerts (Corporate) ----
  const alerts = [
    { id: 'A001', employee: 'Clara Davis', employeeId: 'E003', type: 'critical', message: 'Stress level exceeded 90% — immediate intervention recommended', timestamp: new Date(Date.now() - 300000).toISOString(), resolved: false },
    { id: 'A002', employee: 'Grace Park', employeeId: 'E007', type: 'critical', message: 'Critical blood pressure detected: 148/94 mmHg', timestamp: new Date(Date.now() - 900000).toISOString(), resolved: false },
    { id: 'A003', employee: 'Bob Williams', employeeId: 'E002', type: 'warning', message: 'Elevated stress pattern detected over 3 consecutive days', timestamp: new Date(Date.now() - 3600000).toISOString(), resolved: false },
    { id: 'A004', employee: 'Jack Thompson', employeeId: 'E010', type: 'warning', message: 'Blood pressure trending upward — recommend check-in', timestamp: new Date(Date.now() - 7200000).toISOString(), resolved: true },
    { id: 'A005', employee: 'Emma Brown', employeeId: 'E005', type: 'warning', message: 'Stress level above threshold during work hours', timestamp: new Date(Date.now() - 14400000).toISOString(), resolved: true }
  ];

  // ---- Suggestions Engine ----
  function generateSuggestions(snapshot = {}) {
    const base = [
      { id: 1, title: 'Practice Deep Breathing', description: 'Try 4-7-8 breathing technique for 5 minutes. Inhale for 4 seconds, hold for 7, exhale for 8.', category: 'Mindfulness', priority: 'high', icon: 'wind' },
      { id: 2, title: 'Take a 15-Minute Walk', description: 'Light physical activity can reduce cortisol levels by up to 25%. Walk outdoors if possible.', category: 'Exercise', priority: 'medium', icon: 'footprints' },
      { id: 3, title: 'Hydrate Regularly', description: 'Dehydration increases cortisol. Aim for 8 glasses of water daily. Set hourly reminders.', category: 'Nutrition', priority: 'medium', icon: 'droplets' },
      { id: 4, title: 'Progressive Muscle Relaxation', description: 'Systematically tense and relax muscle groups to release physical stress. Start from toes to head.', category: 'Relaxation', priority: 'high', icon: 'heart-pulse' },
      { id: 5, title: 'Limit Caffeine Intake', description: 'Reduce coffee and energy drinks after 2 PM. Caffeine amplifies stress-induced blood pressure spikes.', category: 'Nutrition', priority: 'low', icon: 'coffee' },
      { id: 6, title: 'Schedule a Wellness Check', description: 'Your recent readings suggest a professional evaluation would be beneficial. Book an appointment this week.', category: 'Medical', priority: 'high', icon: 'stethoscope' }
    ];

    if (snapshot && snapshot.stressLevel >= 70) {
      base.unshift({ id: 7, title: 'Immediate Stress Intervention', description: 'Your stress level is critically high. Stop current activity, find a quiet space, and focus on slow breathing for 10 minutes.', category: 'Urgent', priority: 'critical', icon: 'alert-triangle' });
    }
    if (snapshot && snapshot.systolic >= 140) {
      base.push({ id: 8, title: 'Monitor Blood Pressure', description: 'Your BP is elevated. Sit calmly, avoid salt and stimulants, and re-measure in 30 minutes. If persistent, contact your doctor.', category: 'Medical', priority: 'critical', icon: 'activity' });
    }

    return base;
  }

  // ---- localStorage operations ----
  function saveReadings(readings) {
    localStorage.setItem('lifeBand_readings', JSON.stringify(readings));
  }

  function loadReadings() {
    const stored = localStorage.getItem('lifeBand_readings');
    if (stored) return JSON.parse(stored);
    const fresh = generateHealthReadings(14);
    saveReadings(fresh);
    return fresh;
  }

  function clearAll() {
    localStorage.removeItem('lifeBand_readings');
    localStorage.removeItem('lifeBand_user');
    localStorage.removeItem('lifeBand_profile');
    localStorage.removeItem('lifeBand_onboarded');
  }

  // ---- Public API ----
  return {
    rand, pick, formatDate, formatTime, daysAgo,
    generateHealthReadings,
    getDailyAverages,
    getCurrentSnapshot,
    generateSuggestions,
    saveReadings,
    loadReadings,
    clearAll,
    doctors,
    employees,
    alerts
  };

})();
