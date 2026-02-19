import React from 'react';
import { getBreedCollection } from '../utils/systems.js';
import { spriteToURL, ICO_PAW, ICO_STAR, ICO_HEART, ICO_QUESTION } from './sprites.js';

export default function CollectionPanel({ animals, adopted }) {
  const collection = getBreedCollection(animals, adopted);
  const seen = collection.filter(b => b.seen).length;
  const total = collection.length;
  const adopted_c = collection.filter(b => b.adopted).length;
  const pct = Math.round((seen / total) * 100);

  return (
    <div className="coll-panel">
      {/* Progress header */}
      <div className="coll-header">
        <img src={spriteToURL(ICO_PAW, 3)} alt="" className="coll-hi" />
        <div>
          <div className="coll-title">Breed Encyclopedia</div>
          <div className="coll-sub">{seen}/{total} discovered ({pct}%) | {adopted_c} breeds adopted</div>
        </div>
      </div>
      <div className="coll-bar"><div className="coll-fill" style={{ width: `${pct}%` }} /></div>

      {/* Species sections */}
      {['dog', 'cat', 'rabbit'].map(sp => {
        const items = collection.filter(b => b.species === sp);
        const spSeen = items.filter(b => b.seen).length;
        return (
          <div key={sp} className="coll-section">
            <div className="coll-sp-hdr">
              <span className="coll-sp-name">{sp === 'dog' ? 'Dogs' : sp === 'cat' ? 'Cats' : 'Rabbits'}</span>
              <span className="coll-sp-count">{spSeen}/{items.length}</span>
            </div>
            <div className="coll-grid">
              {items.map(b => (
                <div key={b.breed} className={`coll-item ${b.seen ? 'seen' : 'locked'} ${b.adopted ? 'adopted' : ''} ${b.rarity}`}>
                  {b.seen ? (
                    <>
                      <div className="ci-name">{b.breed}</div>
                      <div className={`ci-rarity ${b.rarity}`}>{b.rarity}</div>
                      {b.adopted && <img src={spriteToURL(ICO_HEART, 2)} className="ci-badge" alt="" />}
                    </>
                  ) : (
                    <>
                      <img src={spriteToURL(ICO_QUESTION, 3)} className="ci-lock" alt="" />
                      <div className="ci-name">???</div>
                      <div className={`ci-rarity ${b.rarity}`}>{b.rarity}</div>
                    </>
                  )}
                </div>
              ))}
            </div>
          </div>
        );
      })}
    </div>
  );
}
