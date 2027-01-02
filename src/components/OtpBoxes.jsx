"use client";

import { useEffect, useRef } from "react";

export default function OtpBoxes({
  length = 6,
  value = "",
  onChange,
  disabled = false,
  autoFocus = true,
  ariaLabelPrefix = "OTP digit",
}) {
  const inputsRef = useRef([]);

  const digits = Array.from({ length }, (_, idx) => value[idx] || "");

  useEffect(() => {
    if (autoFocus && !disabled) {
      inputsRef.current[0]?.focus();
    }
  }, [autoFocus, disabled]);

  function focusAt(index) {
    const clamped = Math.max(0, Math.min(length - 1, index));
    inputsRef.current[clamped]?.focus();
  }

  function commitDigits(nextDigits) {
    const joined = nextDigits.join("").slice(0, length);
    onChange?.(joined);
  }

  function handleChange(index, e) {
    const raw = e.target.value || "";
    const cleaned = raw.replace(/\D/g, "");

    if (!cleaned) {
      const next = [...digits];
      next[index] = "";
      commitDigits(next);
      return;
    }

    const next = [...digits];
    const chars = cleaned.slice(0, length - index).split("");
    for (let i = 0; i < chars.length; i += 1) {
      next[index + i] = chars[i];
    }
    commitDigits(next);

    const nextFocus = Math.min(length - 1, index + chars.length);
    focusAt(nextFocus);
  }

  function handleKeyDown(index, e) {
    if (e.key === "Backspace") {
      if (digits[index]) {
        const next = [...digits];
        next[index] = "";
        commitDigits(next);
        focusAt(index);
      } else if (index > 0) {
        const next = [...digits];
        next[index - 1] = "";
        commitDigits(next);
        focusAt(index - 1);
      }
      return;
    }

    if (e.key === "ArrowLeft" && index > 0) {
      e.preventDefault();
      focusAt(index - 1);
    } else if (e.key === "ArrowRight" && index < length - 1) {
      e.preventDefault();
      focusAt(index + 1);
    }
  }

  function handlePaste(index, e) {
    e.preventDefault();
    const pasted = (e.clipboardData?.getData("text") || "").replace(/\D/g, "");
    if (!pasted) return;

    const next = [...digits];
    const chars = pasted.slice(0, length - index).split("");
    for (let i = 0; i < chars.length; i += 1) {
      next[index + i] = chars[i];
    }
    commitDigits(next);

    const targetIndex = Math.min(length - 1, index + chars.length);
    focusAt(targetIndex);
  }

  return (
    <div
      style={{
        display: "flex",
        gap: "8px",
        justifyContent: "center",
        alignItems: "center",
      }}
    >
      {digits.map((digit, index) => (
        <input
          key={index}
          ref={(el) => {
            inputsRef.current[index] = el;
          }}
          type="text"
          inputMode="numeric"
          autoComplete={index === 0 ? "one-time-code" : "off"}
          pattern="[0-9]*"
          maxLength={length}
          disabled={disabled}
          value={digit}
          aria-label={`${ariaLabelPrefix} ${index + 1}`}
          onChange={(e) => handleChange(index, e)}
          onKeyDown={(e) => handleKeyDown(index, e)}
          onPaste={(e) => handlePaste(index, e)}
          onFocus={(e) => e.currentTarget.select()}
          className="control"
          style={{
            width: "44px",
            height: "50px",
            textAlign: "center",
            fontSize: "20px",
            fontWeight: 600,
            padding: 0,
            letterSpacing: 0,
          }}
        />
      ))}
    </div>
  );
}