import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  compareRange, demoAppointments, demoDoses, doseStatus, emergencyCases,
  estimateQueue, formatTime, matchDonors, rankAppointments, weights,
} from '../assets/models.mjs';

test('the queue keeps priority and arrival order, and assigns the first available team', () => {
  const queue = estimateQueue(emergencyCases, 2);
  assert.deepEqual(queue.map(item => item.arrival), [0, 7, 2, 5, 9, 3, 8, 6]);
  assert.deepEqual(queue.map(item => item.wait), [0, 0, 25, 25, 45, 45, 57, 65]);
  assert.equal(estimateQueue(emergencyCases, 1).at(-1).wait, 134);
  assert.deepEqual(estimateQueue([], 2), []);
  const urgent = estimateQueue([...emergencyCases, { level: 1, arrival: 10 }], 2);
  assert.equal(urgent[0].arrival, 10);
  assert.equal(urgent[0].wait, 0);
});

test('appointment scores are deterministic and explain the effect of reminders', () => {
  const values = Object.fromEntries(weights.map(({ key, value }) => [key, value]));
  const appointments = demoAppointments();
  assert.deepEqual(appointments, demoAppointments());
  const ranked = rankAppointments(appointments, values);
  assert.equal(ranked.length, 24);
  assert.ok(ranked.every((item, index) => index === 0 || item.risk <= ranked[index - 1].risk));
  const appointment = { ...appointments[0], hadReminder: false };
  const [before] = rankAppointments([appointment], values);
  const [after] = rankAppointments([{ ...appointment, hadReminder: true }], values);
  assert.ok(after.risk < before.risk);
});

test('donors must be available, local and within demo timing and distance limits', () => {
  const donor = { id: 1, type: 'A+', area: 'دبي', km: 5, days: 90, available: true };
  const donors = [
    donor,
    { ...donor, id: 2, type: 'O-', km: 3 },
    { ...donor, id: 3, available: false },
    { ...donor, id: 4, days: 89 },
    { ...donor, id: 5, km: 6 },
    { ...donor, id: 6, area: 'عجمان' },
  ];
  const query = { type: 'A+', area: 'دبي', minimumDays: 90, radius: 5 };
  assert.deepEqual(matchDonors(donors, query).map(item => item.id), [1]);
  assert.deepEqual(matchDonors(donors, { ...query, allowCompatible: true }).map(item => item.id), [1, 2]);
});

test('ranges reject missing or inverted bounds and include both endpoints', () => {
  assert.equal(compareRange(1, 1, 2), 'in');
  assert.equal(compareRange(2, 1, 2), 'in');
  assert.equal(compareRange(0, 1, 2), 'low');
  assert.equal(compareRange(3, 1, 2), 'high');
  assert.equal(compareRange(1, 2, 1), 'invalid');
  assert.equal(compareRange(NaN, 1, 2), 'invalid');
});

test('the dose window and simulated midnight use consistent boundaries', () => {
  const [dose] = demoDoses;
  assert.equal(doseStatus(dose, dose.time - 1, false), 'soon');
  assert.equal(doseStatus(dose, dose.time, false), 'due');
  assert.equal(doseStatus(dose, dose.time + 59, false), 'due');
  assert.equal(doseStatus(dose, dose.time + 60, false), 'missed');
  assert.equal(doseStatus(dose, dose.time + 60, true), 'taken');
  assert.equal(formatTime(1445), '00:05');
});
