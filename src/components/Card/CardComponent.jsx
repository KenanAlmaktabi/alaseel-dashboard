
import React from 'react';
import './CardComponent.css';

const CardComponent = ({title, imageUrl, details, buttons, headerContent, imageBorder = true, imageShadow = true
}) => {
  return (
      <div className="card">
          <div className="card-header">
          {headerContent || <h3 className="card-title">{title}</h3>}
          </div>

      <hr className="divider" />

      {imageUrl && (
        <img
          src={imageUrl}
          alt={title}
          className={`card-image ${imageBorder ? 'with-border' : ''} ${imageShadow ? 'with-shadow' : ''}`}
        />
      )}

     
      {details && (
        <div className="details">
          {Object.entries(details).map(([label, value]) => (
            <p key={label}><strong>{label}:</strong> {value}</p>
          ))}
        </div>
      )}

     
      {buttons && (
        <div className="buttons">
          {buttons.map((button, index) => (
            <button
              key={index}
              className={`button ${button.className || ''}`}
              onClick={button.onClick}
            >
              {button.label}
            </button>
          ))}
        </div>
      )}
    </div>
  );
};

export default CardComponent;