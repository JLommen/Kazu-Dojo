import { describe, expect, test } from 'vitest'
import { counterPatterns, datePatterns, numberPatterns } from '../patterns'

describe('patterns', () => {
  test.each([
    ['7', ['digits:1']],
    ['358', ['300', 'digits:3']],
    ['8642', ['8000', '600', 'digits:4']],
    ['10000000', ['1000万', 'digits:8']],
    ['1000', ['digits:4']],
    ['1000000000000', ['兆', 'digits:13']],
    ['2000000000000', ['digits:13']],
  ])('number %s', (digits, expected) => {
    expect(numberPatterns(digits)).toEqual(expected)
  })

  test.each([
    ['3', 'hon', ['hon:3']],
    ['13', 'hon', ['hon:3']],
    ['20', 'hon', ['hon:10']],
    ['300', 'hon', ['hon:100', '300']],
    ['1', 'nin', ['nin:=1']],
    ['11', 'nin', ['nin:1']],
    ['20', 'sai', ['sai:=20']],
  ] as const)('%s with %s', (count, id, expected) => {
    expect(counterPatterns(count, id)).toEqual(expected)
  })

  test('dates and times', () => {
    const parts = { year: 1804, month: 9, day: 20, hour: 16, minute: 23, second: 5 }
    expect(datePatterns(parts, '24-hour')).toEqual([
      '800',
      'year:4',
      'month:9',
      'day:20',
      'hour:16',
      'minute:3',
      'second',
    ])
    expect(datePatterns({ hour: 16 }, '12-hour')).toEqual(['hour:4'])
  })
})
