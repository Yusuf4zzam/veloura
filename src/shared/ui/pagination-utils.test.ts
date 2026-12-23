import { describe, expect, it } from 'vitest'
import { pageWindow } from './pagination-utils'

describe('pageWindow', () => {
  it('shows every page when there are only a few', () => {
    expect(pageWindow(1, 3)).toEqual([1, 2, 3])
  })

  it('collapses distant pages into gaps while keeping first, last and neighbours', () => {
    expect(pageWindow(5, 10)).toEqual([1, null, 4, 5, 6, null, 10])
  })

  it('does not insert a gap for a single skipped page', () => {
    expect(pageWindow(3, 6)).toEqual([1, 2, 3, 4, null, 6])
  })

  it('handles a single page', () => {
    expect(pageWindow(1, 1)).toEqual([1])
  })
})
