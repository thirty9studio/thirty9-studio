import React, { useState } from "react";

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  hue?: number;
  isLoading?: boolean;
  loadingText?: string;
  icon?: React.ReactNode;
  iconPosition?: "left" | "right";
  href?: string;
  target?: string;
  rel?: string;
  children?: React.ReactNode;
}

export function Button({
  hue = 358, // Brand red color hue
  isLoading = false,
  loadingText,
  icon,
  iconPosition = "right",
  children,
  className = "",
  onClick,
  href,
  target,
  rel,
  ...props
}: ButtonProps) {
  const [isFocused, setIsFocused] = useState(false);
  const activeLoading = isLoading || (isFocused && isLoading);

  const renderLetters = (text: string, prefix: string) => {
    return text.split("").map((letter, i) => (
      <span
        key={`${prefix}-${i}`}
        className="gen-btn-letter"
        style={{
          animationDelay: `${i * 0.05}s`
        }}
      >
        {letter === " " ? "\u00A0" : letter}
      </span>
    ));
  };

  const textContent = typeof children === "string" ? children : "";
  const finalLoadingText = loadingText || (textContent ? `${textContent}...` : "Loading...");
  const isFullWidth = className.includes("w-full");

  const hasBgClass = className.includes("bg-");
  const hasTextColorClass = className.includes("text-");
  const customClasses = `${!hasBgClass ? "bg-[#0c0c0e]" : "has-custom-bg"} ${!hasTextColorClass ? "text-white" : "has-custom-text"}`;

  const buttonProps = {
    className: `gen-btn ${isFullWidth ? "w-full" : ""} ${customClasses} ${className}`,
    "data-loading": activeLoading,
    onFocus: () => setIsFocused(true),
    onBlur: () => setIsFocused(false),
  };

  const content = (
    <>
      {icon && iconPosition === "left" && (
        <span className="gen-btn-icon mr-2">{icon}</span>
      )}

      <div className="gen-txt-wrapper">
        <div className="gen-txt-1">
          {textContent ? renderLetters(textContent, "t1") : children}
        </div>
        <div className="gen-txt-2">
          {renderLetters(finalLoadingText, "t2")}
        </div>
      </div>

      {icon && iconPosition === "right" && (
        <span className="gen-btn-icon ml-2">{icon}</span>
      )}
    </>
  );

  return (
    <div 
      className={`relative ${isFullWidth ? "w-full" : "inline-block"} group`}
      style={{
        ["--highlight-color-hue" as any]: `${hue}deg`
      }}
    >
      <style>{`
        .gen-btn {
          --border-radius: 9999px;
          --padding: 4px;
          --transition: 0.4s;

          user-select: none;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          padding: 0.75rem 1.75rem;
          font-family: "Presicav", sans-serif;
          font-size: 10px;
          font-weight: 700;
          letter-spacing: 0.2em;
          text-transform: uppercase;
          text-decoration: none;

          box-shadow:
            inset 0px 1px 1px rgba(255, 255, 255, 0.15),
            inset 0px 2px 2px rgba(255, 255, 255, 0.1),
            0px 4px 12px rgba(0, 0, 0, 0.5);

          border: solid 1px rgba(255, 255, 255, 0.08);
          border-radius: var(--border-radius);
          cursor: pointer;
          transition: box-shadow var(--transition), border var(--transition), background-color var(--transition), transform var(--transition), color var(--transition);
        }
        
        .gen-btn::before {
          content: "";
          position: absolute;
          top: calc(0px - var(--padding));
          left: calc(0px - var(--padding));
          width: calc(100% + var(--padding) * 2);
          height: calc(100% + var(--padding) * 2);
          border-radius: calc(var(--border-radius) + var(--padding));
          pointer-events: none;
          background-image: linear-gradient(0deg, rgba(0,0,0,0.4), rgba(0,0,0,0.8));

          z-index: -1;
          transition: box-shadow var(--transition), filter var(--transition);
          box-shadow: 0 -8px 8px -6px rgba(0,0,0,0) inset, 
            0 -16px 16px -8px rgba(0,0,0,0) inset,
            1px 1px 1px rgba(255,255,255,0.08), 
            2px 2px 2px rgba(255,255,255,0.04), 
            -1px -1px 1px rgba(0,0,0,0.2),
            -2px -2px 2px rgba(0,0,0,0.1);
        }
        
        .gen-btn::after {
          content: "";
          position: absolute;
          top: 0;
          left: 0;
          width: 100%;
          height: 100%;
          border-radius: inherit;
          pointer-events: none;
          background-image: linear-gradient(
            0deg,
            #fff,
            hsl(var(--highlight-color-hue), 100%, 65%),
            hsla(var(--highlight-color-hue), 100%, 65%, 40%),
            12%,
            transparent
          );
          background-position: 0 0;
          opacity: 0;
          transition: opacity var(--transition), filter var(--transition);
        }

        .gen-btn-letter {
          position: relative;
          display: inline-block;
          color: currentColor;
          animation: gen-letter-anim 3s ease-in-out infinite;
          transition: color var(--transition), text-shadow var(--transition), opacity var(--transition), transform var(--transition);
        }

        @keyframes gen-letter-anim {
          0%, 100% {
            text-shadow: none;
            opacity: 0.7;
          }
          50% {
            text-shadow: 0 0 4px currentColor;
            opacity: 1;
          }
        }

        .gen-btn-icon {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          transition: transform var(--transition), color var(--transition), filter var(--transition);
          color: currentColor;
        }

        .gen-txt-wrapper {
          position: relative;
          display: inline-flex;
          align-items: center;
          justify-content: center;
        }
        
        .gen-txt-1 {
          display: inline-flex;
          align-items: center;
          transition: opacity 0.3s ease;
        }
        
        .gen-txt-2 {
          position: absolute;
          display: inline-flex;
          align-items: center;
          opacity: 0;
          pointer-events: none;
          transition: opacity 0.3s ease;
        }
        
        /* Loading (Active) state */
        .gen-btn[data-loading="true"] .gen-txt-1 {
          opacity: 0;
        }
        .gen-btn[data-loading="true"] .gen-txt-2 {
          opacity: 1;
          position: relative;
          pointer-events: auto;
        }

        .gen-btn[data-loading="true"] .gen-btn-letter {
          animation: gen-focused-letter-anim 1s ease-in-out forwards, gen-letter-anim 1.2s ease-in-out infinite;
          animation-delay: 0s, 1s;
        }
        
        @keyframes gen-focused-letter-anim {
          0%, 100% { filter: blur(0px); }
          50% {
            transform: scale(1.1);
            filter: blur(4px) brightness(150%) drop-shadow(0 0 8px hsl(var(--highlight-color-hue), 100%, 75%));
          }
        }

        .gen-btn[data-loading="true"]::before {
          box-shadow: 0 -8px 12px -6px rgba(255,255,255,0.2) inset,
            0 -16px 16px -8px hsla(var(--highlight-color-hue), 100%, 70%, 20%) inset,
            1px 1px 1px rgba(255,255,255,0.2), 
            2px 2px 2px rgba(255,255,255,0.067), 
            -1px -1px 1px rgba(0,0,0,0.133),
            -2px -2px 2px rgba(0,0,0,0.067);
        }
        
        .gen-btn[data-loading="true"]::after {
          opacity: 0.6;
          mask-image: linear-gradient(0deg, #fff, transparent);
          filter: brightness(100%);
        }

        /* Hover & Active states */
        .gen-btn:active {
          transform: scale(0.98);
        }
        .gen-btn:not(.has-custom-bg):active {
          background-color: hsla(var(--highlight-color-hue), 50%, 12%, 0.9);
          border: solid 1px hsla(var(--highlight-color-hue), 100%, 80%, 70%);
        }
        .gen-btn:active::before {
          box-shadow: 0 -8px 12px -6px rgba(255,255,255,0.667) inset,
            0 -16px 16px -8px hsla(var(--highlight-color-hue), 100%, 70%, 80%) inset,
            1px 1px 1px rgba(255,255,255,0.267), 
            2px 2px 2px rgba(255,255,255,0.133), 
            -1px -1px 1px rgba(0,0,0,0.133),
            -2px -2px 2px rgba(0,0,0,0.067);
        }
        .gen-btn:active::after {
          opacity: 1;
          mask-image: linear-gradient(0deg, #fff, transparent);
          filter: brightness(200%);
        }

        .gen-btn:hover {
          border: solid 1px hsla(var(--highlight-color-hue), 100%, 75%, 0.5);
          box-shadow:
            0 0 20px hsla(var(--highlight-color-hue), 100%, 60%, 0.15),
            inset 0px 1px 1px rgba(255, 255, 255, 0.25),
            0px 6px 16px rgba(0, 0, 0, 0.6);
        }
        .gen-btn:hover::before {
          box-shadow: 0 -8px 8px -6px rgba(255,255,255,0.6) inset,
            0 -16px 16px -8px hsla(var(--highlight-color-hue), 100%, 70%, 0.3) inset,
            1px 1px 1px rgba(255,255,255,0.15), 
            2px 2px 2px rgba(255,255,255,0.08), 
            -1px -1px 1px rgba(0,0,0,0.15),
            -2px -2px 2px rgba(0,0,0,0.08);
        }
        .gen-btn:hover::after {
          opacity: 1;
          mask-image: linear-gradient(0deg, #fff, transparent);
        }
        .gen-btn:hover .gen-btn-letter {
          text-shadow: 0 0 6px hsla(var(--highlight-color-hue), 100%, 75%, 0.8);
        }
        .gen-btn:hover .gen-btn-icon {
          filter: drop-shadow(0 0 4px hsl(var(--highlight-color-hue), 100%, 70%));
        }
      `}</style>
      
      {href ? (
        <a 
          href={href} 
          target={target} 
          rel={rel} 
          onClick={onClick}
          {...(buttonProps as any)}
          style={{ display: "inline-flex" }}
        >
          {content}
        </a>
      ) : (
        <button 
          type={props.type || "button"} 
          onClick={onClick}
          {...buttonProps}
          {...(props as any)}
        >
          {content}
        </button>
      )}
    </div>
  );
}

export default Button;
