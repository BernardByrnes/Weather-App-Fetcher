/**
 * @jest-environment jsdom
 */

// Mock fetch globally
global.fetch = jest.fn();

// Create a mock DOM environment
document.body.innerHTML = `
  <input id="cityInput" type="text">
  <button id="getWeatherBtn">Get Weather</button>
  <div id="loading" class="hidden">Loading...</div>
  <div id="error" class="hidden"></div>
  <div id="weatherDisplay" class="hidden">
    <h2 id="cityName"></h2>
    <p id="currentTemp"></p>
    <p id="conditionText"></p>
    <img id="conditionIcon" alt="Weather condition">
  </div>
`;

// Import the constants and functions from script.js
const scriptContent = require('../script.js');

describe('Weather App Tests', () => {
  beforeEach(() => {
    // Clear mock data before each test
    fetch.mockClear();
    
    // Reset DOM elements
    document.getElementById('error').classList.add('hidden');
    document.getElementById('loading').classList.add('hidden');
    document.getElementById('weatherDisplay').classList.add('hidden');
    document.getElementById('cityInput').value = '';
  });

  test('should handle empty city input', async () => {
    // Trigger button click with empty input
    await document.getElementById('getWeatherBtn').onclick();

    // Check if error message is displayed
    const error = document.getElementById('error');
    expect(error.textContent).toBe('Please enter a city name');
    expect(error.classList.contains('hidden')).toBeFalsy();
  });

  test('should handle city not found', async () => {
    // Mock unsuccessful geocoding response
    fetch.mockImplementationOnce(() => 
      Promise.resolve({
        json: () => Promise.resolve({ results: null })
      })
    );

    // Set city input and trigger search
    document.getElementById('cityInput').value = 'NonexistentCity';
    await document.getElementById('getWeatherBtn').onclick();

    // Check if appropriate error is displayed
    const error = document.getElementById('error');
    expect(error.textContent).toBe('City not found');
    expect(error.classList.contains('hidden')).toBeFalsy();
  });

  test('should display weather data successfully', async () => {
    // Mock successful geocoding response
    fetch
      .mockImplementationOnce(() => 
        Promise.resolve({
          json: () => Promise.resolve({
            results: [{
              latitude: 51.5074,
              longitude: -0.1278,
              name: 'London',
              country: 'United Kingdom'
            }]
          })
        })
      )
      // Mock successful weather response
      .mockImplementationOnce(() => 
        Promise.resolve({
          json: () => Promise.resolve({
            current: {
              temperature_2m: 20,
              weather_code: 0
            }
          })
        })
      );

    // Set city input and trigger search
    document.getElementById('cityInput').value = 'London';
    await document.getElementById('getWeatherBtn').onclick();

    // Check if weather data is displayed correctly
    const weatherDisplay = document.getElementById('weatherDisplay');
    expect(weatherDisplay.classList.contains('hidden')).toBeFalsy();
    
    expect(document.getElementById('cityName').textContent).toBe('London, United Kingdom');
    expect(document.getElementById('currentTemp').textContent).toBe('Temperature: 20°C');
    expect(document.getElementById('conditionText').textContent).toBe('Condition: Clear sky');
    expect(document.getElementById('conditionIcon').src).toContain('01d.png');
  });

  test('should handle API errors', async () => {
    // Mock failed fetch
    fetch.mockImplementationOnce(() => Promise.reject('API Error'));

    // Set city input and trigger search
    document.getElementById('cityInput').value = 'London';
    await document.getElementById('getWeatherBtn').onclick();

    // Check if error message is displayed
    const error = document.getElementById('error');
    expect(error.textContent).toBe('Failed to fetch weather data');
    expect(error.classList.contains('hidden')).toBeFalsy();
  });
});
