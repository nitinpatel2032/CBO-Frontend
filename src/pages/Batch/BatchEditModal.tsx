import React, { useState, useEffect } from 'react';
import { Modal, Button } from '../../components/common'; // Assuming these exist
import Label from '../../components/form/Label';
import Input from '../../components/form/input/InputField';
import axios from 'axios';
import { BACKEND_URL } from '../../helper/BaseUrl';
import { formatMonthYear, autoFormatMonthYear, parseMonthYear } from '../../helper/dateUtils';
import Cookies from 'js-cookie';
import Swal from 'sweetalert2';

interface Batch {
    _id: string;
    batchNo: string;
    expiryDate: string;
    quantityAvailable: number;
    itemCode?: string;
    manufacturingDate?: string;
}

interface BatchEditModalProps {
    batch: Batch | null;
    isOpen: boolean;
    onClose: () => void;
    onSuccess: () => void;
}

const BatchEditModal: React.FC<BatchEditModalProps> = ({ batch, isOpen, onClose, onSuccess }) => {
    const [formData, setFormData] = useState({
        quantityAvailable: 0,
        itemCode: '',
        manufacturingDate: '',
        expiryDate: ''
    });
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        if (batch) {
            const mfgDate = batch.manufacturingDate ? formatMonthYear(batch.manufacturingDate) : '';
            const expDate = batch.expiryDate ? formatMonthYear(batch.expiryDate) : '';

            setFormData({
                quantityAvailable: batch.quantityAvailable,
                itemCode: batch.itemCode || '',
                manufacturingDate: mfgDate === '-' ? '' : mfgDate,
                expiryDate: expDate === '-' ? '' : expDate
            });
        }
    }, [batch]);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { name, value } = e.target;
        let formattedValue = value;

        if (name === 'manufacturingDate' || name === 'expiryDate') {
            formattedValue = autoFormatMonthYear(value);
        }

        setFormData(prev => ({
            ...prev,
            [name]: formattedValue
        }));
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!batch) return;

        setLoading(true);
        try {
            const formatToLocalISODate = (date: Date | null) => {
                if (!date) return null;
                const year = date.getFullYear();
                const month = String(date.getMonth() + 1).padStart(2, '0');
                return `${year}-${month}`;
            };

            await axios.patch(`${BACKEND_URL}/batches/${batch._id}`, {
                quantityAvailable: Number(formData.quantityAvailable),
                itemCode: formData.itemCode,
                manufacturingDate: formatToLocalISODate(parseMonthYear(formData.manufacturingDate)),
                expiryDate: formatToLocalISODate(parseMonthYear(formData.expiryDate))
            }, {
                headers: { Authorization: `Bearer ${Cookies.get("CBO-Token")}` }
            });
            Swal.fire("Success", "Batch updated successfully", "success");
            onSuccess();
            onClose();
        } catch (error: any) {
            console.error("Error updating batch", error);
            Swal.fire("Error", error.response?.data?.message || "Failed to update batch", "error");
        } finally {
            setLoading(false);
        }
    };

    if (!isOpen || !batch) return null;

    return (
        <Modal
            isOpen={isOpen}
            onClose={onClose}
            title={`Edit Batch: ${batch.batchNo}`}
            size="md"
            headerColor="blue"
            footer={
                <>
                    <Button variant="secondary" onClick={onClose}>Cancel</Button>
                    <Button variant="primary" onClick={handleSubmit} disabled={loading}>
                        {loading ? "Updating..." : "Update Batch"}
                    </Button>
                </>
            }
        >
            <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                    <Label>Quantity Available</Label>
                    <Input
                        name="quantityAvailable"
                        type="number"
                        value={formData.quantityAvailable}
                        onChange={handleChange}
                        min="0"
                        className="px-3 py-2 text-sm rounded-md dark:text-slate-300 bg-white dark:bg-gray-950 focus:ring-1 transition-all duration-200 border-slate-200 dark:border-neutral-700 focus:ring-blue-500 focus:border-blue-500 dark:focus:border-blue-500"
                    />
                </div>
                <div>
                    <Label>Item Code</Label>
                    <Input
                        name="itemCode"
                        value={formData.itemCode}
                        onChange={handleChange}
                        placeholder="Enter Item Code"
                        className="px-3 py-2 text-sm rounded-md dark:text-slate-300 bg-white dark:bg-gray-950 focus:ring-1 transition-all duration-200 border-slate-200 dark:border-neutral-700 focus:ring-blue-500 focus:border-blue-500 dark:focus:border-blue-500"
                    />
                </div>
                <div className="grid grid-cols-2 gap-4">
                    <div>
                        <Label>Manufacturing Date</Label>
                        <Input
                            name="manufacturingDate"
                            type="text"
                            placeholder="MM/YYYY"
                            maxLength={7}
                            value={formData.manufacturingDate}
                            onChange={handleChange}
                            className="px-3 py-2 text-sm rounded-md dark:text-slate-300 bg-white dark:bg-gray-950 focus:ring-1 transition-all duration-200 border-slate-200 dark:border-neutral-700 focus:ring-blue-500 focus:border-blue-500 dark:focus:border-blue-500"
                        />
                    </div>
                    <div>
                        <Label>Expiry Date</Label>
                        <Input
                            name="expiryDate"
                            type="text"
                            placeholder="MM/YYYY"
                            maxLength={7}
                            value={formData.expiryDate}
                            onChange={handleChange}
                            className="px-3 py-2 text-sm rounded-md dark:text-slate-300 bg-white dark:bg-gray-950 focus:ring-1 transition-all duration-200 border-slate-200 dark:border-neutral-700 focus:ring-blue-500 focus:border-blue-500 dark:focus:border-blue-500"
                        />
                    </div>
                </div>
            </form>
        </Modal>
    );
};

export default BatchEditModal;
