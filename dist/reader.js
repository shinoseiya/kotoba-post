'use strict'

// Only shared vocabulary and the delivery goal cross the reader boundary.
function readLetter({text, goal, shared}) {
  const t = text.normalize('NFKC').replace(/[\s。、，,！!]/g, '').replace(/船長のナギ|ナギ船長|船長/g, 'ナギ')
    .replace(/鞄|カバン/g, 'かばん').replace(/ぼうし/g, '帽子')
  const result = (state, facts = {}) => ({state, facts})
  if (goal === '配置') {
    const [left, right] = shared
    const choices = parseArt(text, [null, left, null, right])
    return result(choices === null ? 'unknown' : !choices.length ? 'conflict' : choices.length === 1 ? 'single' : 'multiple', {choices})
  }
  if (goal === '持ち物') {
    if (/^(ミナとナギ|ナギとミナ)(が|は)(お?互い|おたがい|相手)のかばんを持って(いる|います|る)$/.test(t))
      return result('single', {ミナ:'ナギ', ナギ:'ミナ'})
    const clause = /(ミナ|ナギ)[がは](ミナ|ナギ|自分)のかばんを(?:持っている|持っています|持ってる|持ち|持っていて)?/gy
    const owners = {}
    let index = 0
    while (index < t.length) {
      const match = clause.exec(t)
      if (!match) return result(/^(あの子|その子)/.test(t) ? 'multiple' : 'unknown')
      index = clause.lastIndex
      const [, person, owner] = match
      const name = owner === '自分' ? person : owner
      if (owners[person] && owners[person] !== name) return result('conflict')
      owners[person] = name
    }
    if (!/(持っている|持っています|持ってる)$/.test(t)) return result('unknown')
    return result(Object.keys(owners).length === 2 ? 'single' : 'multiple', owners)
  }
  if (goal === '帽子') {
    const match = t.match(/^(ミナ|ナギ)[がは](ミナ|ナギ)(に|から)(?:自分の)?帽子を(貸した|かした|借りた|かりた)$/)
    if (!match || match[1] === match[2]) return result('unknown')
    if (/貸した|かした/.test(match[4]) && match[3] === 'に') return result('single',{from:match[1],to:match[2]})
    if (/借りた|かりた/.test(match[4])) return result('single',{from:match[2],to:match[1]})
    return result('unknown')
  }
  if (goal === '出港の理由') {
    const child = /(?:子ども|子供|子)が(?:桟橋に)?(?:いた|いる|残っていた)(?:から|ため)?$/.test(t)
    const purpose = /^(?:(?:まだ乗っていない|親と離れた|母親と離れた|桟橋にいる|小さな)?(?:子ども|子供|子)(?:を|が))(?:桟橋に)?(?:残したまま(?:出港|出発)しない|置き去りにしない|置いていかない|取り残されないようにする|船に乗せる)(?:ため|から|ようにするため)(?:です)?$/.test(t)
    if (purpose) return result('single',{purpose:true})
    if (child) return result('multiple',{child:true})
  }
  return result('unknown')
}

function verifyLetter(goal, reading, target) {
  if (reading.state !== 'single') return false
  const f = reading.facts
  switch (goal) {
    case '持ち物': return f.ミナ === 'ナギ' && f.ナギ === 'ミナ'
    case '帽子': return f.from === 'ナギ' && f.to === 'ミナ'
    case '出港の理由': return f.purpose === true
    case '配置': return f.choices[0] === target
    default: return false
  }
}
const readerGoals = ['持ち物','配置','帽子','出港の理由']
function readCurrent(reader = readLetter) {
  return reader({text:job.text, goal:readerGoals[m], shared:m === 1 ? [stage[1],stage[3]] : []})
}
