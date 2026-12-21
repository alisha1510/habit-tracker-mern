/**
 * In-memory stand-in for the Habit model, used by the API tests so they run
 * without a MongoDB server. Schema validation still uses the REAL Mongoose
 * schema, so the validation rules under test are the production ones.
 */
const mongoose = require('mongoose');

const RealHabit = jest.requireActual('../src/models/Habit');

let store = [];

async function validate(data) {
  await new RealHabit(data).validate();
}

function withSort(list) {
  const promise = Promise.resolve(list);
  promise.sort = () => Promise.resolve(list);
  return promise;
}

const FakeHabit = {
  reset() {
    store = [];
  },

  find() {
    return withSort([...store]);
  },

  async findById(id) {
    return store.find((h) => String(h._id) === String(id)) || null;
  },

  async create(data) {
    await validate(data);
    const now = new Date();
    const doc = {
      _id: new mongoose.Types.ObjectId(),
      name: data.name.trim(),
      description: data.description ? data.description.trim() : '',
      color: data.color || '#4f46e5',
      completions: [],
      createdAt: now,
      updatedAt: now,
    };
    store.push(doc);
    return doc;
  },

  async findByIdAndUpdate(id, update) {
    const doc = store.find((h) => String(h._id) === String(id));
    if (!doc) return null;

    if (update.$addToSet) {
      const day = update.$addToSet.completions;
      if (!doc.completions.includes(day)) doc.completions.push(day);
    } else if (update.$pull) {
      doc.completions = doc.completions.filter((d) => d !== update.$pull.completions);
    } else {
      await validate({ ...doc, ...update });
      Object.assign(doc, update);
    }
    return doc;
  },

  async findByIdAndDelete(id) {
    const index = store.findIndex((h) => String(h._id) === String(id));
    if (index === -1) return null;
    return store.splice(index, 1)[0];
  },
};

module.exports = FakeHabit;
