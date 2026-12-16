// Input rows: unique task name, duration in days, then prerequisites.
export function schedule(source) {
  const lines = source.trim().split(/\r?\n/).filter(line => line.trim())
  if (!lines.length || lines.length > 200) throw Error('Enter 1–200 tasks.')
  const tasks = new Map()
  for (const line of lines) {
    const [name, days, ...deps] = line.split(',').map(s => s.trim())
    if (!name || tasks.has(name)) throw Error('Missing or repeated name: ' + name)
    if (!/^[1-9]\d{0,3}$/.test(days)) throw Error(name + ' needs 1–9999 whole days.')
    if (deps.includes('') || new Set(deps).size !== deps.length)
      throw Error(name + ' has an empty or repeated dependency.')
    tasks.set(name, {name, days: Number(days), deps})
  }

  const order = []
  const visiting = new Set()
  function visit(name) {
    const task = tasks.get(name)
    if (!task) throw Error('Unknown dependency: ' + name)
    if (visiting.has(name)) throw Error('Cycle: ' + [...visiting, name].slice([...visiting].indexOf(name)).join(' → '))
    if (task.end) return task.end
    visiting.add(name)
    task.start = Math.max(0, ...task.deps.map(visit))
    task.end = task.start + task.days
    visiting.delete(name)
    order.push(task)
    return task.end
  }

  const duration = Math.max(...Array.from(tasks.keys(), visit))
  // Each successor imposes an upper bound on its predecessors' finishes.
  for (const task of [...order].reverse()) {
    task.slack = (task.latest ?? duration) - task.end
    for (const key of task.deps) {
      const parent = tasks.get(key)
      parent.latest = Math.min(parent.latest ?? duration, task.start + task.slack)
    }
  }
  return {duration, order}
}
