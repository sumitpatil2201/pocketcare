/**
 * PocketCare — Chart.js Handlers for Optical PPG Signal & Historical Vitals Trends
 */

let ppgChartInstance = null;
let historyChartInstance = null;

const MAX_PPG_POINTS = 50;

function initPpgChart() {
  const ctx = document.getElementById('ppgChart').getContext('2d');
  
  const labels = Array.from({ length: MAX_PPG_POINTS }, (_, i) => i);
  const initialData = Array(MAX_PPG_POINTS).fill(null);

  ppgChartInstance = new Chart(ctx, {
    type: 'line',
    data: {
      labels: labels,
      datasets: [
        {
          label: 'Infrared (IR)',
          borderColor: '#a855f7',
          backgroundColor: 'rgba(168, 85, 247, 0.1)',
          data: [...initialData],
          borderWidth: 1.8,
          pointRadius: 0,
          tension: 0.3,
          yAxisID: 'y'
        },
        {
          label: 'Red Channel',
          borderColor: '#f43f5e',
          backgroundColor: 'rgba(244, 63, 94, 0.1)',
          data: [...initialData],
          borderWidth: 1.8,
          pointRadius: 0,
          tension: 0.3,
          yAxisID: 'y'
        }
      ]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      animation: false,
      plugins: {
        legend: {
          labels: { color: '#94a3b8', font: { size: 10 } }
        },
        tooltip: { enabled: false }
      },
      scales: {
        x: {
          display: false
        },
        y: {
          grid: { color: '#1e293b' },
          ticks: { color: '#64748b', font: { size: 9 } }
        }
      }
    }
  });
}

function updatePpgChart(redVal, irVal) {
  if (!ppgChartInstance) return;

  const irDataset = ppgChartInstance.data.datasets[0].data;
  const redDataset = ppgChartInstance.data.datasets[1].data;

  irDataset.push(irVal);
  redDataset.push(redVal);

  if (irDataset.length > MAX_PPG_POINTS) {
    irDataset.shift();
    redDataset.shift();
  }

  ppgChartInstance.update('none'); // non-blocking update
}

function initHistoryChart() {
  const ctx = document.getElementById('historyChart').getContext('2d');

  historyChartInstance = new Chart(ctx, {
    type: 'line',
    data: {
      labels: [],
      datasets: [
        {
          label: 'Heart Rate (BPM)',
          borderColor: '#f43f5e',
          backgroundColor: 'rgba(244, 63, 94, 0.15)',
          data: [],
          borderWidth: 2,
          pointRadius: 2,
          tension: 0.2,
          yAxisID: 'yBpm'
        },
        {
          label: 'SpO₂ (%)',
          borderColor: '#00e5ff',
          backgroundColor: 'rgba(0, 229, 255, 0.15)',
          data: [],
          borderWidth: 2,
          pointRadius: 2,
          tension: 0.2,
          yAxisID: 'ySpo2'
        }
      ]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: {
          labels: { color: '#94a3b8', font: { size: 11 } }
        }
      },
      scales: {
        x: {
          grid: { color: '#1e293b' },
          ticks: { color: '#64748b', font: { size: 9 }, maxTicksLimit: 8 }
        },
        yBpm: {
          type: 'linear',
          position: 'left',
          min: 40,
          max: 160,
          grid: { color: '#1e293b' },
          ticks: { color: '#f43f5e', font: { size: 10 } },
          title: { display: true, text: 'BPM', color: '#f43f5e', font: { size: 10 } }
        },
        ySpo2: {
          type: 'linear',
          position: 'right',
          min: 80,
          max: 100,
          grid: { drawOnChartArea: false },
          ticks: { color: '#00e5ff', font: { size: 10 } },
          title: { display: true, text: 'SpO₂ %', color: '#00e5ff', font: { size: 10 } }
        }
      }
    }
  });
}

function addHistoryRecord(timeStr, bpm, spo2) {
  if (!historyChartInstance) return;

  const chart = historyChartInstance;
  chart.data.labels.push(timeStr);
  chart.data.datasets[0].data.push(bpm);
  chart.data.datasets[1].data.push(spo2);

  // Keep up to 100 session records in memory
  if (chart.data.labels.length > 100) {
    chart.data.labels.shift();
    chart.data.datasets[0].data.shift();
    chart.data.datasets[1].data.shift();
  }

  chart.update();
}

function resetHistoryChart() {
  if (!historyChartInstance) return;
  historyChartInstance.data.labels = [];
  historyChartInstance.data.datasets[0].data = [];
  historyChartInstance.data.datasets[1].data = [];
  historyChartInstance.update();
}
