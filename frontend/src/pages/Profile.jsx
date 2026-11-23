import React from 'react'
import { useContext, useState } from 'react'
import { UserContext } from '../contexts/authContext';
import FontLinks from '../components/FontLinks';
import Sidebar from '../components/sidebar/Sidebar';
import { useForm } from 'react-hook-form';
import axios from 'axios';
import { toast, Slide } from 'react-toastify'

const Profile = ({ setUser }) => {
  const user = useContext(UserContext);
  const { register, handleSubmit, setError, formState: { errors } } = useForm();

  const onSubmit = async (data) => {
    try {
      if (!data.full_name) {
        data.full_name = null;
      }

      const res = await axios.put("http://localhost:5000/profile", data);
      toast.success("Account updated successfully", {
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
      setUser(res.data.user);
    } catch (err) {
      const subjectOfError = err.response.data.subject;
      const errorMessage = err.response.data.message;
      console.log(err.response.data);
      setError(subjectOfError, {
        message: errorMessage
      });
    }
  }

  return (
    <>
      <FontLinks/>
      <div className="main-page">
        <div className="main-app">
          <Sidebar/>
          <main className="main-content">
            <h1 className="main-title">Profile</h1>
            <form className='profile-form' onSubmit={handleSubmit(onSubmit)}>
              <div className='profile-main'>
                  <span className="profile-avatar" aria-hidden="true">
                    <svg viewBox="0 0 24 24"><path d="M12 12a5 5 0 1 0-5-5 5 5 0 0 0 5 5Zm0 2c-4.4 0-8 2.2-8 5v2h16v-2c0-2.8-3.6-5-8-5Z"/></svg>
                  </span>
                  <div>
                    <label htmlFor="username">Username</label>
                    <input {...register("username", {
                      required: "Username is required",
                      minLength: {
                        value: 3,
                        message: "Username must have at least 3 characters"
                      },
                      maxLength: {
                        value: 16,
                        message: "Username cannot exceed 16 characters"
                      }, 
                      validate: (value) => {
                        if (/[^a-zA-Z0-9_-]/.test(value) ) {
                          return "Username can't contain white space and special characters besides dashes (-) and underscores (_)";
                        }
                      }
                    })} 
                    defaultValue={user.username}/>
                    {errors.username && <div className='error-msg'>{errors.username.message}</div>}
                    <p className="profile-role">{user.role_id == "2" ? "Veggiefy member" : "Veggiefy admin"}</p>
                  </div>
              </div>

              <h3>Personal information</h3>
              <div className='profile-field'>
                <label htmlFor="full-name">Full name</label>
                <input {...register("full_name", {
                  required: false,
                  maxLength: {
                    value: 255,
                    message:  "Full name cannot exceed 255 characters"
                  },
                  validate: (value) => {
                    if (!/[a-zA-Z.'-]+(?: [a-zA-Z.'-]+)*$/.test(value)) {
                      return "Full name cannot contain trailing spaces and special characters besides an apostrophe ('), period (.), and dash (-)"
                    }
                  }
                })} 
                defaultValue={user.full_name}
                />
                {errors.full_name && <div className='error-msg'>{errors.full_name.message}</div>}
              </div>

              <h3>Contact details</h3>
              <div className='profile-field'>
                <label htmlFor="email">Email</label>
                <input {...register("email", {
                  required: "Email is required",
                  pattern: {
                    value: /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/,
                    message: "Invalid email"
                  }
                })} 
                defaultValue={user.email}/>
                {errors.email && <div className='error-msg'>{errors.email.message}</div>}
              </div>

              <div className='profile-field'>
                <label htmlFor="phone-no">Phone no</label>
                <input {...register("phone_no", {
                  required: "Phone number is required",
                  minLength: {
                    value: 11,
                    message: "Phone number must be 11 digits"
                  },
                  maxLength: {
                    value: 11,
                    message: "Phone number cannot exceed 11 digits"
                  },
                  pattern: {
                    value: /^[0-9]+$/,
                    message: "Phone number must only contain digits"
                  }
                })} 
                defaultValue={user.phone_no}/>
                {errors.phone_no && <div className='error-msg'>{errors.phone_no.message}</div>}
              </div>

              <button className="dialog-btn dialog-btn-dark">Save</button>
            </form>
          </main>
        </div>
      </div>
    </>
  )
}

export default Profile