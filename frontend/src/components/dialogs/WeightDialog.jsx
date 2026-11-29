import React, { useEffect, useState } from 'react'
import { socket } from '../../socket.js'
import axios from 'axios';

const WeightDialog = ({ ref, setDialogOpen, dialogOpen, targetWeight, orderItemId, orderId, setData }) => {
  const preparingStatusId = 2;
  const readyStatusId = 3;
  console.log("rerender");

  const [ weight, setWeight ] = useState();
  const [ targetWeightMet, setTargetWeightMet ] = useState(false);

  useEffect(() => {
    const updateWeight = (data) => {
      setWeight(data);
    }

    if (dialogOpen) {
      socket.on('load-cell-output', updateWeight);
    }
  
    return () => {
      socket.removeListener('load-cell-output', updateWeight);
    }
  }, [dialogOpen]);

  useEffect(() => {
    if (dialogOpen) {
      if ((weight / 1000) > targetWeight * 0.98 && (weight / 1000) < targetWeight * 1.02) {
        setTargetWeightMet(true);
      } else {
        setTargetWeightMet(false);
      }
    } 
  }, [weight])

  if (weight == null) {
    return (
      <dialog ref={ref} className='dialog'>
        <form>
          <h2 id="dialogTitle">Weighing scale disconnected</h2>
          <p>Please connect a weighing scale to use weight verification</p>
          
          <div className='dialog-actions'>
            <button type="button" className='dialog-btn dialog-btn-light' onClick={() => {setDialogOpen(false)}}>Close</button>
          </div>
        </form>
      </dialog>
    )
  }

  const setOrderStatus = async () => {
    const allItemsReady =  await axios.get(`http://localhost:5000/admin/orders/${orderId}/items/ready`);

    if (allItemsReady.data) {
      axios.put(`http://localhost:5000/admin/orders/${orderId}?statusId=${readyStatusId}`); 
      return;
    } 

    axios.put(`http://localhost:5000/admin/orders/${orderId}?statusId=${preparingStatusId}`); 
  }

  const setItemStatusToReady = async (e) => {
    e.preventDefault();
    const res = await axios.put(`http://localhost:5000/admin/orders/${orderId}/items/${orderItemId}?statusId=${readyStatusId}`);
    setDialogOpen(false);
    setOrderStatus();
    setData(res.data);
  }

  return (
    <dialog ref={ref} className='dialog'>
      <form className='weight-dialog-form'>
        <h2 id="dialogTitle">Verify weight</h2>
        <div>Target: {targetWeight} kg +/- 2%</div>
        <div className='hint'>{targetWeight * 1.02} kg &gt; weight &gt; {targetWeight * 0.98} kg</div>
        <div className={targetWeightMet ? "current-weight met" : "current-weight"}>
          {targetWeightMet &&           
            <svg width="30px" height="30px" viewBox="0 0 640 640">
              <path fill="rgb(27, 94, 32)" d="M530.8 134.1C545.1 144.5 548.3 164.5 537.9 178.8L281.9 530.8C276.4 538.4 267.9 543.1 258.5 543.9C249.1 544.7 240 541.2 233.4 534.6L105.4 406.6C92.9 394.1 92.9 373.8 105.4 361.3C117.9 348.8 138.2 348.8 150.7 361.3L252.2 462.8L486.2 141.1C496.6 126.8 516.6 123.6 530.9 134z"/>
            </svg>
          }
          <span>{(weight / 1000).toFixed(2)} kg ({weight} g)</span>
        </div>
        <div className='dialog-actions'>
          <button type='button' className='dialog-btn dialog-btn-light' onClick={() => {setDialogOpen(false)}}>Close</button>
          <button type='button' className='dialog-btn dialog-btn-dark'
            onClick={setItemStatusToReady} 
            disabled={!targetWeightMet}>
              Verify
          </button>
        </div>
      </form>
    </dialog>
  )
}

export default WeightDialog