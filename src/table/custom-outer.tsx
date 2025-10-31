import React from "react";

export const CustomOuter = React.forwardRef<HTMLDivElement, any>((props, ref) => {
  // console.log('props',props);
  return (
    <div 
      ref={ref} 
      {...props} 
      style={{ 
        ...props.style, 
        overflow: "hidden",
      }} 
      />
  );
});