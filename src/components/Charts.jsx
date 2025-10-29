
import React from 'react'
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, PieChart, Pie, Cell, Legend } from 'recharts'
export default function Charts({ officeCounts, pie }){
  return (<div className="grid md:grid-cols-3 gap-4">
    <div className="card card-pad md:col-span-2 h-80">
      <div className="h2 mb-2">Records by Office</div>
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={officeCounts.slice(0,15)}>
          <XAxis dataKey="name" hide /><YAxis allowDecimals={false}/><Tooltip/><Legend/>
          <Bar dataKey="value" name="Records"/>
        </BarChart>
      </ResponsiveContainer>
    </div>
    <div className="card card-pad h-80">
      <div className="h2 mb-2">Liability Diff Split</div>
      <ResponsiveContainer width="100%" height="100%">
        <PieChart>
          <Pie data={pie} dataKey="value" nameKey="name" label outerRadius={100}>
            {pie.map((_,i)=><Cell key={i}/>)}
          </Pie>
          <Tooltip/><Legend/>
        </PieChart>
      </ResponsiveContainer>
    </div>
  </div>)
}
