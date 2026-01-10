import PageMeta from "../../components/common/PageMeta";
import AuthLayout from "./AuthPageLayout";
import SignInForm from "../../components/auth/SignInForm";

export default function SignIn() {
  return (
    <>
      <PageMeta
        title="SIGNIN | CBO - MANMED "
        description="Sign in to access CBO"
      />
      <AuthLayout>
        <SignInForm />
      </AuthLayout>
    </>
  );
}
