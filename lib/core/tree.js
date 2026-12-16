'use strict'

const {
  wellknownHeaderNames,
  headerNameLowerCasedRecord
} = require('./constants')

class TstNode {
  /** @type {any} */
  value = null
  /** @type {null | TstNode} */
  left = null
  /** @type {null | TstNode} */
  middle = null
  /** @type {null | TstNode} */
  right = null
  /** @type {number} */
  code
  /**
   * @param {string} key
   * @param {any} value
   * @param {number} index
   */
  constructor (key, value, index) {
    if (index === undefined || index >= key.length) {
      throw new TypeError('Unreachable')
    }
    const code = this.code = key.charCodeAt(index)
    // check code is ascii string
    if (code > 0x7F) {
      throw new TypeError('key must be ascii string')
    }
    if (key.length !== ++index) {
      this.middle = new TstNode(key, value, index)
    } else {
      this.value = value
    }
  }

  /**
   * @param {string} key
   * @param {any} value
   * @returns {void}
   */
  add (key, value) {
    const length = key.length
    if (length === 0) {
      throw new TypeError('Unreachable')
    }
    let index = 0
    /**
     * @type {TstNode}
     */
    let node = this
    while (true) {
      const code = key.charCodeAt(index)
      // check code is ascii string
      if (code > 0x7F) {
        throw new TypeError('key must be ascii string')
      }
      if (node.code === code) {
        if (length === ++index) {
          node.value = value
          break
        } else if (node.middle !== null) {
          node = node.middle
        } else {
          node.middle = new TstNode(key, value, index)
          break
        }
      } else if (node.code < code) {
        if (node.left !== null) {
          node = node.left
        } else {
          node.left = new TstNode(key, value, index)
          break
        }
      } else if (node.right !== null) {
        node = node.right
      } else {
        node.right = new TstNode(key, value, index)
        break
      }
    }
  }

  /**
   * @param {Uint8Array} key
   * @param {number} [index=0]
   * @returns {any}
   */
  search (key, index = 0) {
    const keylength = key.length
    /**
     * @type {TstNode|null}
     */
    let node = this
    while (node !== null) {
      let code = key[index]
      // A-Z
      // First check if it is bigger than 0x5a.
      // Lowercase letters have higher char codes than uppercase ones.
      // Also we assume that headers will mostly contain lowercase characters.
      if (code <= 0x5a && code >= 0x41) {
        // Lowercase for uppercase.
        code |= 32
      }
      while (node !== null) {
        if (code === node.code) {
          if (keylength === ++index) {
            // Returns value since it is the last key.
            return node.value
          }
          node = node.middle
          break
        }
        node = node.code < code ? node.left : node.right
      }
    }
    return null
  }
}

class TernarySearchTree {
  /** @type {(TstNode | null)[]} */
  nodes = new Array(128).fill(null)

  /**
   * @param {string} key
   * @param {any} value
   * @returns {void}
   * */
  insert (key, value) {
    if (key.length === 0) {
      throw new TypeError('Unreachable')
    }
    const code = key.charCodeAt(0)
    if (code > 0x7F) {
      throw new TypeError('key must be ascii string')
    }
    const root = this.nodes[code]
    if (root === null) {
      this.nodes[code] = new TstNode(key, value, 0)
    } else {
      root.add(key, value)
    }
  }

  /**
   * @param {Uint8Array} key
   * @returns {any}
   */
  lookup (key) {
    const keylength = key.length
    if (keylength === 0) {
      return null
    }
    let code = key[0]
    if (code <= 0x5a && code >= 0x41) {
      code |= 32
    }
    const root = this.nodes[code]
    if (root === undefined || root === null) {
      return null
    }
    if (keylength === 1) {
      return root.value
    }
    return root.middle !== null ? root.middle.search(key, 1) : null
  }
}

const tree = new TernarySearchTree()

/**
 * Insert sorted header names in median-first order so sibling BSTs stay balanced.
 * @param {readonly string[]} names
 * @param {number} lo
 * @param {number} hi
 */
function insertBalanced (names, lo, hi) {
  if (lo > hi) return
  const mid = (lo + hi) >>> 1
  const key = headerNameLowerCasedRecord[names[mid]]
  tree.insert(key, key)
  insertBalanced(names, lo, mid - 1)
  insertBalanced(names, mid + 1, hi)
}

insertBalanced(wellknownHeaderNames, 0, wellknownHeaderNames.length - 1)

module.exports = {
  TernarySearchTree,
  tree
}
