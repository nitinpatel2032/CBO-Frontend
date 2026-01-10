import React, { useState, useEffect } from 'react';
import { Modal, Button } from '../../components/common'; // Assuming these exist
import Label from '../../components/form/Label';
import Input from '../../components/form/input/InputField';
import axios from 'axios';
import { BACKEND_URL } from '../../helper/BaseUrl';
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
            setFormData({
                quantityAvailable: batch.quantityAvailable,
                itemCode: batch.itemCode || '',
                manufacturingDate: batch.manufacturingDate ? new Date(batch.manufacturingDate).toISOString().split('T')[0] : '',
                expiryDate: batch.expiryDate ? new Date(batch.expiryDate).toISOString().split('T')[0] : ''
            });
        }
    }, [batch]);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { name, value } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: value
        }));
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!batch) return;

        setLoading(true);
        try {
            await axios.patch(`${BACKEND_URL}/batches/${batch._id}`, {
                quantityAvailable: Number(formData.quantityAvailable),
                itemCode: formData.itemCode,
                manufacturingDate: formData.manufacturingDate,
                expiryDate: formData.expiryDate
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
                    />
                </div>
                <div>
                    <Label>Item Code</Label>
                    <Input
                        name="itemCode"
                        value={formData.itemCode}
                        onChange={handleChange}
                        placeholder="Enter Item Code"
                    />
                </div>
                <div className="grid grid-cols-2 gap-4">
                    <div>
                        <Label>Manufacturing Date</Label>
                        <Input
                            name="manufacturingDate"
                            type="date"
                            value={formData.manufacturingDate}
                            onChange={handleChange}
                        />
                    </div>
                    <div>
                        <Label>Expiry Date</Label>
                        <Input
                            name="expiryDate"
                            type="date"
                            value={formData.expiryDate}
                            onChange={handleChange}
                        />
                    </div>
                </div>
            </form>
        </Modal>
    );
};

export default BatchEditModal;
