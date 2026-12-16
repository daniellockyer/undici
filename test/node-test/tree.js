'use strict'

const { TernarySearchTree, tree } = require('../../lib/core/tree')
const { wellknownHeaderNames, headerNameLowerCasedRecord } = require('../../lib/core/constants')
const { describe, test } = require('node:test')
const assert = require('node:assert')

describe('Ternary Search Tree', () => {
  test('The empty key cannot be added.', () => {
    assert.throws(() => new TernarySearchTree().insert('', ''))
    const tst = new TernarySearchTree()
    tst.insert('a', 'a')
    assert.throws(() => tst.insert('', ''))
  })

  test('looking up not inserted key returns null', () => {
    const tst = new TernarySearchTree()
    tst.insert('a', 'a')
    assert.strictEqual(tst.lookup(Buffer.from('non-existent')), null)
  })

  test('not ascii string', () => {
    assert.throws(() => new TernarySearchTree().insert('\x80', 'a'))
    const tst = new TernarySearchTree()
    tst.insert('a', 'a')
    // throw on TstNode
    assert.throws(() => tst.insert('\x80', 'a'))
  })

  test('duplicate key', () => {
    const tst = new TernarySearchTree()
    const key = 'a'
    const lookupKey = Buffer.from(key)
    tst.insert(key, 'a')
    assert.strictEqual(tst.lookup(lookupKey), 'a')
    tst.insert(key, 'b')
    assert.strictEqual(tst.lookup(lookupKey), 'b')
  })

  test('empty buffer and non-ascii lookup return null', () => {
    const tst = new TernarySearchTree()
    tst.insert('a', 'a')
    assert.strictEqual(tst.lookup(Buffer.alloc(0)), null)
    assert.strictEqual(tst.lookup(Buffer.from([0x80])), null)
    assert.strictEqual(tst.lookup(Buffer.from([0x61, 0x80])), null)
    assert.strictEqual(tree.lookup(Buffer.alloc(0)), null)
    assert.strictEqual(tree.lookup(Buffer.from([0xff])), null)
  })

  test('single-character and prefix lookups', () => {
    const tst = new TernarySearchTree()
    tst.insert('ab', 'ab')
    assert.strictEqual(tst.lookup(Buffer.from('a')), null)
    assert.strictEqual(tst.lookup(Buffer.from('ab')), 'ab')
    assert.strictEqual(tst.lookup(Buffer.from('AB')), 'ab')
    assert.strictEqual(tst.lookup(Buffer.from('abc')), null)
    tst.insert('a', 'a')
    assert.strictEqual(tst.lookup(Buffer.from('a')), 'a')
    assert.strictEqual(tst.lookup(Buffer.from('A')), 'a')
    assert.strictEqual(tst.lookup(Buffer.from('ab')), 'ab')
  })

  test('tree', () => {
    for (let i = 0; i < wellknownHeaderNames.length; ++i) {
      const key = wellknownHeaderNames[i]
      const expected = headerNameLowerCasedRecord[key]
      assert.strictEqual(tree.lookup(Buffer.from(key)), expected)
      assert.strictEqual(tree.lookup(Buffer.from(key.toLowerCase())), expected)
      assert.strictEqual(tree.lookup(Buffer.from(key.toUpperCase())), expected)
    }
    assert.strictEqual(tree.lookup(Buffer.from('x-request-id')), null)
    assert.strictEqual(tree.lookup(Buffer.from('content-')), null)
  })

  test('fuzz', () => {
    const LENGTH = 2000
    const characters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789'
    const charactersLength = characters.length

    function generateAsciiString (length) {
      let result = ''
      for (let i = 0; i < length; ++i) {
        result += characters[Math.floor(Math.random() * charactersLength)]
      }
      return result
    }
    const tst = new TernarySearchTree()

    /** @type {string[]} */
    const random = new Array(LENGTH)
    /** @type {Buffer[]} */
    const randomBuffer = new Array(LENGTH)

    for (let i = 0; i < LENGTH; ++i) {
      const key = generateAsciiString((Math.random() * 100 + 5) | 0)
      const lowerCasedKey = random[i] = key.toLowerCase()
      randomBuffer[i] = Buffer.from(key)
      tst.insert(lowerCasedKey, lowerCasedKey)
    }

    for (let i = 0; i < LENGTH; ++i) {
      assert.strictEqual(tst.lookup(randomBuffer[i]), random[i])
    }
  })
})
