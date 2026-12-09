import React from "react";

export function makeRow(rowdata: string | number, className = "") {
  return <div className={className}>{rowdata}</div>;
}
