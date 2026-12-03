import express from 'express'
import cors from 'cors'
import fs from 'fs'
import path from 'path'
import { fileURLToPath } from 'url'

const app = express()
app.use(cors())
app.use(express.json())
const __dirname = path.dirname(fileURLToPath(import.meta.url))
const dbPath = path.join(__dirname, 'db.json')
const initial = {
  users: [],
  spaces: [
    { id: 1, name: 'A-01', zone: 'Ground Floor', type: 'Regular', status: 'Available' },
    { id: 2, name: 'A-02', zone: 'Ground Floor', type: 'Regular', status: 'Available' },
    { id: 3, name: 'A-03', zone: 'Ground Floor', type: 'Regular', status: 'Available' },
    { id: 4, name: 'B-01', zone: 'Second Floor', type: 'Covered', status: 'Available' },
    { id: 5, name: 'B-02', zone: 'Second Floor', type: 'Covered', status: 'Available' },
    { id: 6, name: 'P-01', zone: 'Ground Floor', type: 'PWD', status: 'Available' }
  ],
  reservations: []
}
if (!fs.existsSync(dbPath)) fs.writeFileSync(dbPath, JSON.stringify(initial, null, 2))
const read = () => JSON.parse(fs.readFileSync(dbPath, 'utf8'))
const write = data => fs.writeFileSync(dbPath, JSON.stringify(data, null, 2))
app.get('/api/data', (req, res) => res.json(read()))
app.post('/api/register', (req, res) => {
  const { name, email, password } = req.body
  if (!name || !email || !password) return res.status(400).json({ message: 'Please complete all fields.' })
  const db = read()
  if (email.toLowerCase() === 'admin@parkease.com') return res.status(400).json({ message: 'This email is reserved for Admin/Staff.' })
  if (db.users.some(u => u.email.toLowerCase() === email.toLowerCase())) return res.status(409).json({ message: 'Email is already registered.' })
  const user = { id: Date.now(), name, email, password, role: 'customer' }
  db.users.push(user); write(db)
  res.status(201).json({ user: { id: user.id, name, email, role: user.role } })
})
app.post('/api/login', (req, res) => {
  const { email, password } = req.body
  if (email === 'admin@parkease.com' && password === 'admin6767') {
    return res.json({ user: { id: 'admin', name: 'Admin / Staff', email, role: 'admin' } })
  }
  const db = read()
  const user = db.users.find(u => u.email.toLowerCase() === String(email).toLowerCase() && u.password === password)
  if (!user) return res.status(401).json({ message: 'Incorrect email or password.' })
  res.json({ user: { id: user.id, name: user.name, email: user.email, role: 'customer' } })
})
app.put('/api/spaces/:id', (req, res) => {
  const db = read(), id = Number(req.params.id), index = db.spaces.findIndex(s => s.id === id)
  if (index < 0) return res.status(404).json({ message: 'Parking space not found.' })
  db.spaces[index] = { ...db.spaces[index], ...req.body, id }; write(db); res.json(db.spaces[index])
})
app.post('/api/spaces', (req, res) => {
  const db = read()
  const space = { ...req.body, id: Date.now() }
  db.spaces.push(space); write(db); res.status(201).json(space)
})
app.delete('/api/spaces/:id', (req, res) => {
  const db = read(); db.spaces = db.spaces.filter(s => s.id !== Number(req.params.id)); write(db); res.json({ ok: true })
})
app.post('/api/reservations', (req, res) => {
  const db = read()
  const { userId, customerName, email, spaceId, date, time } = req.body
  const space = db.spaces.find(s => s.id === Number(spaceId))
  if (!space) return res.status(404).json({ message: 'Parking space not found.' })
  const duplicate = db.reservations.some(r => r.spaceId === Number(spaceId) && r.date === date && r.time === time && r.status === 'Approved')
  if (duplicate || space.status !== 'Available') return res.status(409).json({ message: 'This space is not currently available.' })
  const reservation = { id: Date.now(), userId, customerName, email, spaceId: Number(spaceId), spaceName: space.name, date, time, status: 'Pending', createdAt: new Date().toISOString() }
  db.reservations.push(reservation); write(db); res.status(201).json(reservation)
})
app.put('/api/reservations/:id', (req, res) => {
  const db = read(), reservation = db.reservations.find(r => r.id === Number(req.params.id))
  if (!reservation) return res.status(404).json({ message: 'Reservation not found.' })
  reservation.status = req.body.status
  reservation.adminNote = req.body.adminNote || ''
  if (req.body.status === 'Approved') {
    const conflict = db.reservations.some(r =>
      r.id !== reservation.id &&
      r.spaceId === reservation.spaceId &&
      r.date === reservation.date &&
      r.time === reservation.time &&
      r.status === 'Approved'
    )
    if (conflict) return res.status(409).json({ message: 'Another approved reservation already uses this slot at that date and time. Please decline this request or review another slot.' })
  }
  write(db); res.json(reservation)
})
app.get('/api/users', (req, res) => res.json(read().users.map(({ password, ...u }) => u)))
app.listen(4000, () => console.log('ParkEase API running at http://localhost:4000'))
