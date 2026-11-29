import { describe, expect, test } from 'vitest';
import { editDistance, isAccepted, isNearMiss, normalize, tokenize } from '../src/services/answerCheck';

describe('normalize', () => {
  test('ignoreerib suuri tähti, kirjavahemärke ja tühikuid', () => {
    expect(normalize('  Hello,   World! ')).toBe('hello world');
  });
  test('lühivormid = täisvormid', () => {
    expect(normalize("I'm fine")).toBe(normalize('I am fine'));
    expect(normalize('She doesn’t work')).toBe(normalize('She does not work'));
    expect(normalize("can't")).toBe(normalize('can not'));
    expect(normalize('cannot')).toBe(normalize('can not'));
  });
  test('omastav ’s jääb alles', () => {
    expect(normalize("Mari's car")).toBe("mari's car");
  });
});

describe('isAccepted', () => {
  test('grammatika peab olema õige', () => {
    expect(isAccepted('works', ['works'])).toBe(true);
    expect(isAccepted('work', ['works'])).toBe(false);
    expect(isAccepted('', ['works'])).toBe(false);
  });
  test('lause dikteerimisel lõpupunkt ega suur täht ei loe', () => {
    expect(isAccepted('nice to meet you', ['Nice to meet you.'])).toBe(true);
  });
});

describe('isNearMiss', () => {
  test('kirjaviga pikemas sõnas', () => {
    expect(isNearMiss('fiften', ['fifteen'])).toBe(true);
    expect(isNearMiss('Nice to meet yuo', ['Nice to meet you.'])).toBe(true);
  });
  test('täiesti vale vastus ei ole "peaaegu"', () => {
    expect(isNearMiss('dog', ['fifteen'])).toBe(false);
    expect(isNearMiss('fifteen', ['fifteen'])).toBe(false);
  });
});

test('editDistance', () => {
  expect(editDistance('kitten', 'sitting')).toBe(3);
  expect(editDistance('', 'abc')).toBe(3);
});

test('tokenize eemaldab kirjavahemärgid sõnade lõpust', () => {
  expect(tokenize('Close the window, please.')).toEqual(['Close', 'the', 'window', 'please']);
  expect(tokenize("Mari's car.")).toEqual(["Mari's", 'car']);
});
