import React, { useState } from 'react';
export default function RatingWidget({ initial, onSubmit }) {
  const [value, setValue] = useState(initial || 0);
  const submit = async (v) => {
    setValue(v);
    if (onSubmit) await onSubmit(v);
  };
  return (
    <div>
      { [1,2,3,4,5].map(i => (
        <button key={i} onClick={() => submit(i)} style={{fontSize: '1.2rem', margin: '0 .25rem'}}>
          { i <= value ? '★' : '☆' }
        </button>
      )) }
    </div>
  );
}
