const { Duration } = require('@js-joda/core');

const show = (label, fn) => {
  let result;
  try { result = String(fn()); } catch (e) { result = `${e.name}: ${e.message}`; }
  console.log(`${label} => ${result}`);
};

show('Duration.ofMillis(500).multipliedBy(20000000)', () => Duration.ofMillis(500).multipliedBy(20000000));
