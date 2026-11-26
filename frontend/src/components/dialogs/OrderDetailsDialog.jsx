import { React, useRef, useContext } from 'react'
import './dialog.css';
import axios from 'axios';
import { toast, Slide } from 'react-toastify';
import { UserContext } from '../../contexts/authContext';

const OrderDetailsDialog = ({ ref, orderItems, totalAmount, setData, setDialogOpen, customer }) => {
  const user = useContext(UserContext);
  const isAdmin = user.role_id == 1;
  const items = orderItems;
  let orderStatus = "";

  if (items.length !== 0) {
    orderStatus = items[0].status_name?.toLowerCase();
  }

  const handleStartPreparing = async () => {
    const preparingStatusId = 2;
    const res = await axios.put(`http://localhost:5000/admin/orders/${items[0].order_id}?statusId=${preparingStatusId}`);
    toast.success("Order has been sent to preparation page", {
      position: "bottom-center",
      autoClose: 5000,
      hideProgressBar: false,
      closeOnClick: false,
      pauseOnHover: true,
      draggable: true,
      progress: undefined,
      theme: "light",
      transition: Slide,
    });
    setData(res.data);
    setDialogOpen(false);
  }

  return (
    <dialog ref={ref} className="dialog" id={isAdmin ? "order-details-dialog" : ""}>
      <form className="order-details-form">
        <div className="order-details-wrapper">

          <div className={isAdmin ? "customer-details" : "hidden"}>
            {isAdmin && <>
              <h2 id="dialogTitle">Customer details</h2>
              <label> Username
                <input value={customer.username} readOnly/>
              </label>
              <label> Full name
                <input value={customer.full_name} readOnly/>
              </label>
              <label> Email
                <input value={customer.email} readOnly/>
              </label>
              <label> Phone no
                <input value={customer.phone_no} readOnly/>
              </label>
            </>}
          </div>

          <div className="order-items">
            <h2 id="dialogTitle">Order items</h2>
              {items.map((item) => {
                return(
                <div key={item.order_item_id} className='order-item'>
                  <span>{item.product_name} ₱({item.price_at_order}) x{item.quantity}</span>
                  <span id='order-item-total'>₱{(item.price_at_order * item.quantity).toFixed(2)}</span>
                </div>)
              })}
              <div id='total-amount'>Total amount<span>₱{totalAmount}</span></div>
          </div>
        </div>

        <div className='dialog-actions'>
          <button type="button" className="dialog-btn dialog-btn-light" id="dialogCancel" onClick={() => {setDialogOpen(false)}}>Close</button>
          {orderStatus == "pending" && isAdmin &&
          <button type="button" className="dialog-btn dialog-btn-dark" onClick={handleStartPreparing}>Start preparing</button>}
        </div>
      </form>
    </dialog> 
  )
}

export default OrderDetailsDialog