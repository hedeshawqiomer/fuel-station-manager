import React, { useState } from "react";
import { useSelector, useDispatch } from "react-redux";
import { addCustomer, deleteCustomer } from "../store/dataSlice";
import { Users, Plus, Search, AlertTriangle } from "lucide-react";
import { toast } from "sonner";
import CustomerGrid from "../Components/shared/CustomerGrid";
import AddCustomerModal from "../Components/shared/AddCustomerModal";

export default function Customers() {
  const dispatch = useDispatch();
  const customers = useSelector((state) => state.data.customers);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");

  const filteredCustomers = customers.filter((c) =>
    c.name.toLowerCase().includes(searchTerm.toLowerCase()),
  );

  const handleAdd = ({ name, phone }, onSuccess) => {
    if (!name.trim()) return toast.error("تکایە ناوی کڕیار بنووسە");
    if (!phone.trim()) return toast.error("تکایە ژمارەی مۆبایل بنووسە");

    const exists = customers.some(
      (c) => c.name.toLowerCase() === name.trim().toLowerCase(),
    );
    if (exists) {
      return toast.error("ئەم کڕیارە پێشتر تۆمارکراوە!");
    }

    const newCustomer = {
      id: crypto.randomUUID(),
      name: name.trim(),
      phone: phone.trim(),
    };

    dispatch(addCustomer(newCustomer));
    toast.success("کڕیار بە سەرکەوتوویی زیادکرا");
    
    if (onSuccess) onSuccess();
  };

  const handleDelete = (id) => {
    toast("دڵنیایت لە سڕینەوەی ئەم کڕیارە؟", {
      action: {
        label: "بەڵێ، بیسڕەوە",
        onClick: () => {
          dispatch(deleteCustomer(id));
          toast.success("کڕیارەکە و هەموو تۆمارەکانی بە سەرکەوتوویی سڕایەوە");
        },
      },
      cancel: { label: "نەخێر" },
      duration: 5000,
      icon: <AlertTriangle className="text-amber-500" size={20} />,
    });
  };

  return (
    <div className="p-6">
      <div className="flex flex-col md:flex-row justify-between items-center mb-8 gap-4">
        <div>
          <h1 className="text-2xl font-bold flex items-center gap-2 text-text-main">
            <Users className="text-primary" /> بەڕێوەبردنی کڕیاران
          </h1>
          <p className="text-text-muted text-sm mt-1">
            لیستی هەموو کڕیارەکان و بەڕێوەبردنیان
          </p>
        </div>

        <div className="flex gap-3 w-full md:w-auto">
          <div className="relative flex-1 md:w-64">
            <input
              type="text"
              placeholder="گەڕان..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="py-2.5 pr-10 pl-4 w-full bg-surface border border-border rounded-lg text-text-main focus:border-primary focus:outline-none placeholder:text-text-muted"
            />
            <Search className="absolute left-3 top-3 text-text-muted" size={18} />
          </div>
          <button
            onClick={() => setIsModalOpen(true)}
            className="btn-primary px-4 flex items-center gap-2"
          >
            <Plus size={20} />
            <span className="hidden sm:inline">زیادکردن</span>
          </button>
        </div>
      </div>

      <CustomerGrid
        filteredCustomers={filteredCustomers}
        handleDelete={handleDelete}
      />

      <AddCustomerModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSave={handleAdd}
      />
    </div>
  );
}
