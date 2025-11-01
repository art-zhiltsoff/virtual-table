import React from "react";

export const CustomOuter = React.forwardRef<HTMLDivElement, any>((props, ref) => {
  return (
    <div 
      ref={ref} 
      {...props} 
      style={{ 
        ...props.style, 
        overflow: "hidden",
        border: "1px solid red",
      }} 
    />
  );
});