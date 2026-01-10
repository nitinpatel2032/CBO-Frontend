import PageBreadcrumb from "../../components/common/PageBreadCrumb";
import PageMeta from "../../components/common/PageMeta";

const Reports = () => {
    return (
        <>
            <PageMeta title="Reports | CBO - MANMED" description="View Reports" />
            <PageBreadcrumb pageTitle="Reports" />
            <div className="rounded-sm border border-stroke bg-white px-5 pt-6 pb-2.5 shadow-default dark:border-strokedark dark:bg-boxdark sm:px-7.5 xl:pb-1">
                <h4 className="mb-6 text-xl font-semibold text-black dark:text-white">
                    Reports
                </h4>
                <div className="flex flex-col items-center justify-center h-64">
                    <p className="text-lg text-gray-500">Reports functionality coming soon.</p>
                </div>
            </div>
        </>
    );
};

export default Reports;
