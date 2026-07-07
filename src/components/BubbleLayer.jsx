import React from 'react';

export default function BubbleLayer() {
  return (
    <div className="bubble-layer" aria-hidden="true">
      <div className="corner-block corner-left" />
      <div className="corner-block corner-right" />
      <div className="bubble bubble-xl bubble-cyan" />
      <div className="bubble bubble-lg bubble-violet" />
      <div className="bubble bubble-md bubble-orange" />
      <div className="bubble bubble-sm bubble-blue" />
      <div className="bubble bubble-xs bubble-pink" />
      <div className="bubble-halo halo-a" />
      <div className="bubble-halo halo-b" />

      <div className="bubble-action action-a">＋</div>
      <div className="bubble-action action-b">✓</div>
      <div className="bubble-action action-c">💬</div>
      <div className="bubble-action action-d">🔍</div>
    </div>
  );
}
