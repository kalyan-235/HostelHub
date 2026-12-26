import { Coffee, UtensilsCrossed } from 'lucide-react';
import { pretty } from '../utils/format.js';
import { EmptyState } from '../components/EmptyState.jsx';

export function Dining({ data, user }) {
  const manager = ['admin', 'warden'].includes(user.role);
  const days = [...new Set(data.menu.map((item) => new Date(item.date).toDateString()))].slice(0, 7);
  const meals = ['breakfast', 'lunch', 'snacks', 'dinner'];
  return <div className="section-stack"><div className="menu-intro"><div className="menu-intro-icon"><Coffee size={21} /></div><div><span className="eyebrow">GOOD FOOD, GOOD DAY</span><h2>This week at Northwood</h2><p>Meals are served in the main dining hall. Menu may vary slightly based on availability.</p></div><div className="serving-hours"><span><i /> SERVING TODAY</span><b>8:00 AM — 8:00 PM</b></div></div>
    {!data.menu.length ? <EmptyState title="The menu is on its way" text={manager ? 'Add a meal plan to let residents know what’s cooking.' : 'Your residence team will share the menu here soon.'} /> : <div className="menu-days">{days.map((day) => { const date = new Date(day); return <section className={`menu-day ${date.toDateString() === new Date().toDateString() ? 'menu-day-today' : ''}`} key={day}><div className="menu-day-heading"><div><span>{date.toDateString() === new Date().toDateString() ? 'TODAY' : date.toLocaleDateString('en-US', { weekday: 'long' }).toUpperCase()}</span><h3>{date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}</h3></div>{date.toDateString() === new Date().toDateString() && <span className="today-chip">TODAY</span>}</div><div className="meal-cards">{meals.map((meal) => { const item = data.menu.find((entry) => new Date(entry.date).toDateString() === day && entry.meal === meal); return <article className={`meal-card ${item ? '' : 'meal-card-empty'}`} key={meal}><span className={`meal-symbol ${meal}`}><UtensilsCrossed size={15} /></span><span className="meal-name">{pretty(meal)}</span>{item ? <><p>{item.items.join(' · ')}</p>{item.note && <small>{item.note}</small>}</> : <p>Menu coming soon</p>}</article>; })}</div></section>; })}</div>}
    {manager && <div className="info-note"><UtensilsCrossed size={17} /><span>Update a meal for a date and meal slot to replace its existing menu entry.</span></div>}
  </div>;
}
