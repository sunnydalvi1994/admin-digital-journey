// import { toast } from 'react-hot-toast';
import { toast } from 'react-toastify';

export const toasterControl = {
  success(msg) {
    toast.success(msg || 'Success!');
  },
  error(msg) {
    toast.error(msg || 'Something went wrong!');
  },
  info(msg) {
    toast(msg);
  }
};
