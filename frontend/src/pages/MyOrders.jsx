import React, { useEffect, useState, useRef } from 'react'
import Sidebar from '../components/sidebar/Sidebar'
import Searchbar from '../components/searchbar/Searchbar'
import FontLinks from '../components/FontLinks'
import axios from 'axios'
import Table from '../components/Table'
import { createColumnHelper } from '@tanstack/react-table'
import OrderDetailsDialog from '../components/dialogs/OrderDetailsDialog'
import useHandleDialog from '../hooks/useHandleDialog'
import ConfirmDialog from '../components/dialogs/ConfirmDialog'
import { toast, Slide } from 'react-toastify';
import FilterButton from '../components/FilterButton'

const MyOrders = () => {
  const orderDetailsDialog = useRef(null);
  const confirmDialog = useRef(null);
  const { setDialogOpen } = useHandleDialog(orderDetailsDialog.current);
  const { setDialogOpen: setConfirmDialogOpen } = useHandleDialog(confirmDialog.current);
  const [orders, setOrders] = useState([{
    cancel_date: "",
    completed_date:"",
    order_date: "",
    order_id: "",
    order_no: "",
    status_id: "",
    status_name: "",
    total_amount: "",
    user_id: ""
  }]);
  const [ globalFilter, setGlobalFilter ] = useState(""); 
  const [ orderItems, setOrderItems ] = useState([]);
  const [ totalAmount, setTotalAmount ] = useState(0);
  const [ orderIdCancel, setOrderIdCancel ] = useState();
  const [ data, setData ] = useState();
  const [ status, setStatus ] = useState(["pending"]);
  const [ columnVisibility, setColumnVisibility ] = useState({
    order_no: true,
    order_date: true,
    completed_date: false,
    cancel_date: false,
    total_amount: true,
    status_name: true,
    actions: true
  });

  useEffect(() => {
    const fetchOrders = async () => {
      try {      
        const res = await axios.get("http://localhost:5000/orders", {
          params: {
            status: status
          },
          paramsSerializer: { indexes: null }
        });
        setOrders(res.data);
      } catch (err) {
        console.log(err);
      }
    }
    fetchOrders();
  }, [data, status]);

  const fetchOrderItems = async (orderId) => {
    try {    
      const orderItems =  await axios.get(`http://localhost:5000/orders/${orderId}/items`);
      setOrderItems(orderItems.data);
    } catch (err) {
      console.log(err);
    }
  }

  const columnHelper = createColumnHelper();
  const columns = [ 
    columnHelper.accessor ("order_no", {
      header: "Order no",
      cell: (props) => <p>{props.getValue()}</p>
    }),
    columnHelper.accessor ("order_date", {
      header: "Order date",
      cell: (props) => <p>{new Date(props.getValue()).toLocaleDateString()}</p>
    }),
    columnHelper.accessor("completed_date", {
      header: "Completed date",
      cell: (props) => <p>{new Date(props.getValue()).toLocaleDateString()}</p>
    }),
    columnHelper.accessor("cancel_date", {
      header: "Cancel date",
      cell: (props) => <p>{new Date(props.getValue()).toLocaleDateString()}</p>
    }),
    columnHelper.accessor ("total_amount", {
      header: "Total amount",
      cell: (props) => <p>₱{props.getValue()}</p>
    }),
    columnHelper.accessor ("status_name", {
      header: "Status",
      cell: (props) => <p>{props.getValue()}</p>
    }),
    columnHelper.display({
      header: "Actions",
      cell: row => {
        return <><button onClick={() => {
          fetchOrderItems(row.row.original.order_id);
          setTotalAmount(row.row.original.total_amount);
          setDialogOpen(true);
        }}>View</button>
        {row.row.original.status_name.toLowerCase() == "pending" && 
        <button onClick={() => {
          setConfirmDialogOpen(true);
          setOrderIdCancel(row.row.original.order_id);
        }}>Cancel</button>}
        </>
      }
    })
  ]

  const cancelOrder = async () => {
    try {    
      const res = await axios.put(`http://localhost:5000/orders/${orderIdCancel}/cancel`);
      setConfirmDialogOpen(false);
      setData(res.data);

      toast.success("Order cancelled successfully", {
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
    } catch (error) {
      console.log(error);
    }
  }

  return (
    <>
      <FontLinks/>
      <div className="main-page">
        <div className="main-app">

          <Sidebar/>

          <main className="main-content">
            <h1 className="main-title">Orders</h1>
            <Searchbar globalFilter={globalFilter} setGlobalFilter={setGlobalFilter}/>

            <div className="filters" role="tablist" aria-label="Filter orders">
              <FilterButton status={status} filterValue="pending" filterName="Pending" onClick={() => {setStatus(["pending"]); setColumnVisibility({...columnVisibility, completed_date: false, cancel_date: false})}}/>
              <FilterButton status={status} filterValue="completed" filterName="Completed" onClick={() => {setStatus(["completed"]); setColumnVisibility({...columnVisibility, completed_date: true, cancel_date: false})}}/>
              <FilterButton status={status} filterValue="cancelled" filterName="Cancelled" onClick={() => {setStatus(["cancelled"]); setColumnVisibility({...columnVisibility, completed_date: false, cancel_date: true})}}/>
            </div>

            <Table columns={columns} data={orders} globalFilter={globalFilter} setGlobalFilter={setGlobalFilter} columnVisibility={columnVisibility}/>
          </main>
        </div>
      </div>

      <OrderDetailsDialog ref={orderDetailsDialog} orderItems={orderItems} totalAmount={totalAmount} setDialogOpen={setDialogOpen}/>
      <ConfirmDialog 
        ref={confirmDialog} 
        title={"Cancel order"} 
        text={"Are you sure you want to cancel this order?"} 
        setDialogOpen={setConfirmDialogOpen}
        onClick={cancelOrder}
      />
    </>
  )
}

export default MyOrders