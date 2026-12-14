import React, { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import axios from "axios";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/components/ui/tabs";
import { useNavigate, useParams, useSearchParams } from "react-router-dom";
import userLogo from "../assets/images.png";
import { useDispatch, useSelector } from "react-redux";
import { toast } from "@/components/ui/toast";
import { setUser } from "@/redux/userSlice";
import { CheckCircle2, Eye, EyeOff, Loader2 } from "lucide-react";
import MyOrder from "./MyOrder";

const BASE_URL =
  import.meta.env.VITE_BACKEND_URL ||
  import.meta.env.VITE_URL ||
  "https://beautycorner-1.onrender.com";

const buildProfileState = (u) => ({
  firstName: u?.firstName ?? "",
  lastName: u?.lastName ?? "",
  email: u?.email ?? "",
  phoneNo: u?.phoneNo ?? "",
  address: u?.address ?? "",
  city: u?.city ?? "",
  zipCode: u?.zipCode ?? "",
  profilePic: u?.profilePic ?? "",
  role: u?.role ?? "user",
});

const getApiErrorMessage = (error, fallback) => {
  const data = error?.response?.data;
  if (typeof data === "object" && data?.message) {
    return data.message;
  }
  if (error?.response?.status === 404) {
    return "API route not found on backend. Please restart your backend server.";
  }
  return fallback;
};

const Profile = () => {
  const { user } = useSelector((store) => store.user);
  const params = useParams();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const userId = params.userId || user?._id;
  const dispatch = useDispatch();

  const initialTab = searchParams.get("tab") === "orders" ? "orders" : "profile";
  const [activeTab, setActiveTab] = useState(initialTab);
  const [updateUser, setUpdateUser] = useState(() => buildProfileState(user));
  const [file, setFile] = useState(null);
  const [saving, setSaving] = useState(false);

  const [passwordForm, setPasswordForm] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });
  const [showPasswords, setShowPasswords] = useState(false);
  const [changingPassword, setChangingPassword] = useState(false);

  useEffect(() => {
    const tabFromUrl = searchParams.get("tab") === "orders" ? "orders" : "profile";
    setActiveTab(tabFromUrl);
  }, [searchParams]);

  useEffect(() => {
    if (user && !file) {
      setUpdateUser(buildProfileState(user));
    }
  }, [user, file]);

  const handleExpiredSession = (msg) => {
    localStorage.removeItem("accessToken");
    localStorage.removeItem("refreshToken");
    dispatch(setUser(null));
    toast.add({
      title: "Session Expired",
      description: msg || "Please log in again to continue.",
      type: "error",
    });
    navigate("/login");
  };

  const handleTabChange = (value) => {
    setActiveTab(value);
    if (value === "orders") {
      setSearchParams({ tab: "orders" });
    } else {
      setSearchParams({});
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setUpdateUser((prev) => ({ ...prev, [name]: value }));
  };

  const handleFileChange = (e) => {
    const selectedFile = e.target.files?.[0];
    if (!selectedFile) return;

    if (updateUser.profilePic?.startsWith("blob:")) {
      URL.revokeObjectURL(updateUser.profilePic);
    }

    setFile(selectedFile);
    setUpdateUser((prev) => ({
      ...prev,
      profilePic: URL.createObjectURL(selectedFile),
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!userId) {
      toast.add({
        title: "Error",
        description: "User ID is missing. Please log in again.",
        type: "error",
      });
      return;
    }

    const accessToken = localStorage.getItem("accessToken");
    if (!accessToken) {
      handleExpiredSession("No active session found. Please log in again.");
      return;
    }

    try {
      setSaving(true);
      const formData = new FormData();
      formData.append("firstName", updateUser.firstName.trim());
      formData.append("lastName", updateUser.lastName.trim());
      formData.append("email", updateUser.email.trim());
      formData.append("phoneNo", updateUser.phoneNo.trim());
      formData.append("address", updateUser.address.trim());
      formData.append("city", updateUser.city.trim());
      formData.append("zipCode", updateUser.zipCode.trim());
      formData.append("role", updateUser.role);

      if (file) {
        formData.append("file", file);
      }

      const res = await axios.put(
        `${BASE_URL}/api/v1/user/update/${userId}`,
        formData,
        {
          headers: {
            Authorization: `Bearer ${accessToken}`,
          },
        }
      );

      if (res.data?.success) {
        if (updateUser.profilePic?.startsWith("blob:")) {
          URL.revokeObjectURL(updateUser.profilePic);
        }
        setFile(null);
        dispatch(setUser(res.data.user));
        setUpdateUser(buildProfileState(res.data.user));
        toast.add({
          title: "Profile Updated",
          description: res.data.message || "Your profile has been updated.",
          type: "success",
        });
      }
    } catch (error) {
      console.log("Profile update error:", error.response?.data || error);
      const status = error.response?.status;
      const errorMsg = getApiErrorMessage(error, "Failed to update profile");

      if (status === 401 || /expired|invalid.*token/i.test(errorMsg)) {
        handleExpiredSession(errorMsg);
        return;
      }

      toast.add({
        title: "Update Failed",
        description: errorMsg,
        type: "error",
      });
    } finally {
      setSaving(false);
    }
  };

  const handlePasswordChange = (e) => {
    const { name, value } = e.target;
    setPasswordForm((prev) => ({ ...prev, [name]: value }));
  };

  const handlePasswordSubmit = async (e) => {
    e.preventDefault();

    if (
      !passwordForm.currentPassword ||
      !passwordForm.newPassword ||
      !passwordForm.confirmPassword
    ) {
      toast.add({
        title: "Missing Fields",
        description: "Please fill in all password fields.",
        type: "error",
      });
      return;
    }

    if (passwordForm.newPassword.length < 6) {
      toast.add({
        title: "Weak Password",
        description: "New password must be at least 6 characters long.",
        type: "error",
      });
      return;
    }

    if (passwordForm.newPassword !== passwordForm.confirmPassword) {
      toast.add({
        title: "Mismatch",
        description: "New password and confirm password do not match.",
        type: "error",
      });
      return;
    }

    const accessToken = localStorage.getItem("accessToken");
    if (!accessToken) {
      handleExpiredSession("No active session found. Please log in again.");
      return;
    }

    try {
      setChangingPassword(true);
      const res = await axios.put(
        `${BASE_URL}/api/v1/user/update-password`,
        passwordForm,
        {
          headers: {
            Authorization: `Bearer ${accessToken}`,
          },
        }
      );

      if (res.data?.success) {
        setPasswordForm({
          currentPassword: "",
          newPassword: "",
          confirmPassword: "",
        });
        toast.add({
          title: "Password Changed",
          description: res.data.message || "Your password has been updated.",
          type: "success",
        });
      }
    } catch (error) {
      console.log("Password update error:", error.response?.data || error);
      const status = error.response?.status;
      const errorMsg = getApiErrorMessage(error, "Could not update password.");

      if (status === 401 || /expired|invalid.*token/i.test(errorMsg)) {
        handleExpiredSession(errorMsg);
        return;
      }

      toast.add({
        title: "Password Update Failed",
        description: errorMsg,
        type: "error",
      });
    } finally {
      setChangingPassword(false);
    }
  };

  return (
    <div className="pt-23 pb-12 min-h-screen bg-gray-100 px-4">
      <Tabs
        value={activeTab}
        onValueChange={handleTabChange}
        className="max-w-7xl mx-auto items-center"
      >
        <TabsList>
          <TabsTrigger value="profile" className="cursor-pointer">
            Profile
          </TabsTrigger>
          <TabsTrigger value="orders" className="cursor-pointer">
            Orders
          </TabsTrigger>
        </TabsList>

        <TabsContent value="profile" className="w-full">
          <div className="flex flex-col items-center mt-4 space-y-10">
            <div className="w-full flex flex-col items-center">
              <h1 className="font-bold mb-6 text-2xl text-gray-800">
                Update Profile
              </h1>

              <div className="w-full flex flex-col md:flex-row gap-8 justify-center items-center md:items-start max-w-3xl">
                <div className="flex flex-col items-center shrink-0">
                  <img
                    src={updateUser?.profilePic || userLogo}
                    alt="Profile"
                    className="w-32 h-32 rounded-full object-cover border-4 border-gray-800 bg-white"
                  />
                  <Label className="mt-4 cursor-pointer bg-gray-700 text-white px-4 py-2 rounded-lg hover:bg-gray-800 transition">
                    Change Picture
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={handleFileChange}
                    />
                  </Label>
                  {file && (
                    <span className="text-xs text-gray-600 mt-1.5 max-w-[180px] truncate">
                      {file.name}
                    </span>
                  )}
                </div>

                <form
                  onSubmit={handleSubmit}
                  className="w-full space-y-4 shadow-lg p-6 rounded-lg bg-white"
                >
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <Label className="block text-sm font-medium">
                        First Name
                      </Label>
                      <Input
                        type="text"
                        name="firstName"
                        placeholder="First name"
                        value={updateUser.firstName}
                        onChange={handleChange}
                        className="w-full border rounded-lg px-3 py-2 mt-1"
                      />
                    </div>
                    <div>
                      <Label className="block text-sm font-medium">
                        Last Name
                      </Label>
                      <Input
                        type="text"
                        name="lastName"
                        placeholder="Last name"
                        value={updateUser.lastName}
                        onChange={handleChange}
                        className="w-full border rounded-lg px-3 py-2 mt-1"
                      />
                    </div>
                  </div>

                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <Label className="block text-sm font-medium">Email</Label>
                      {user?.isVerified && (
                        <span className="inline-flex items-center gap-1 text-xs font-medium text-emerald-700">
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          Verified
                        </span>
                      )}
                    </div>
                    <Input
                      type="email"
                      name="email"
                      disabled
                      value={updateUser.email}
                      className="w-full border rounded-lg px-3 py-2 mt-1 bg-gray-100 cursor-not-allowed"
                    />
                  </div>

                  <div>
                    <Label className="block text-sm font-medium">
                      Phone Number
                    </Label>
                    <Input
                      type="text"
                      name="phoneNo"
                      value={updateUser.phoneNo}
                      onChange={handleChange}
                      placeholder="Enter Your Contact Number"
                      className="w-full border rounded-lg px-3 py-2 mt-1"
                    />
                  </div>

                  <div>
                    <Label className="block text-sm font-medium">
                      Address
                    </Label>
                    <Input
                      type="text"
                      name="address"
                      value={updateUser.address}
                      onChange={handleChange}
                      placeholder="Enter Your Address"
                      className="w-full border rounded-lg px-3 py-2 mt-1"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <Label className="block text-sm font-medium">City</Label>
                      <Input
                        type="text"
                        name="city"
                        value={updateUser.city}
                        onChange={handleChange}
                        placeholder="Enter Your City"
                        className="w-full border rounded-lg px-3 py-2 mt-1"
                      />
                    </div>
                    <div>
                      <Label className="block text-sm font-medium">
                        ZipCode
                      </Label>
                      <Input
                        type="text"
                        name="zipCode"
                        value={updateUser.zipCode}
                        onChange={handleChange}
                        placeholder="Enter Your ZipCode"
                        className="w-full border rounded-lg px-3 py-2 mt-1"
                      />
                    </div>
                  </div>

                  <Button
                    type="submit"
                    disabled={saving}
                    className="w-full mt-4 bg-gray-700 hover:bg-gray-800 text-white font-semibold py-2 rounded-lg cursor-pointer"
                  >
                    {saving ? (
                      <span className="inline-flex items-center gap-2">
                        <Loader2 className="w-4 h-4 animate-spin" />
                        Updating...
                      </span>
                    ) : (
                      "Update Profile"
                    )}
                  </Button>
                </form>
              </div>
            </div>

            <div className="w-full max-w-xl">
              <form
                onSubmit={handlePasswordSubmit}
                className="w-full space-y-4 shadow-lg p-6 rounded-lg bg-white"
              >
                <div className="flex items-center justify-between">
                  <div>
                    <h2 className="text-lg font-bold text-gray-800">
                      Change Password
                    </h2>
                    <p className="text-xs text-gray-500">
                      Enter your current password and choose a new one.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setShowPasswords((prev) => !prev)}
                    className="inline-flex items-center gap-1 text-xs text-gray-600 hover:text-gray-900 cursor-pointer"
                  >
                    {showPasswords ? (
                      <>
                        <EyeOff className="w-4 h-4" />
                        Hide
                      </>
                    ) : (
                      <>
                        <Eye className="w-4 h-4" />
                        Show
                      </>
                    )}
                  </button>
                </div>

                <div>
                  <Label className="block text-sm font-medium">
                    Current Password
                  </Label>
                  <Input
                    type={showPasswords ? "text" : "password"}
                    name="currentPassword"
                    placeholder="Enter current password"
                    value={passwordForm.currentPassword}
                    onChange={handlePasswordChange}
                    className="w-full border rounded-lg px-3 py-2 mt-1"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <Label className="block text-sm font-medium">
                      New Password
                    </Label>
                    <Input
                      type={showPasswords ? "text" : "password"}
                      name="newPassword"
                      placeholder="Enter new password"
                      value={passwordForm.newPassword}
                      onChange={handlePasswordChange}
                      className="w-full border rounded-lg px-3 py-2 mt-1"
                    />
                  </div>
                  <div>
                    <Label className="block text-sm font-medium">
                      Confirm New Password
                    </Label>
                    <Input
                      type={showPasswords ? "text" : "password"}
                      name="confirmPassword"
                      placeholder="Confirm new password"
                      value={passwordForm.confirmPassword}
                      onChange={handlePasswordChange}
                      className="w-full border rounded-lg px-3 py-2 mt-1"
                    />
                  </div>
                </div>

                <Button
                  type="submit"
                  disabled={changingPassword}
                  className="w-full mt-2 bg-gray-800 hover:bg-gray-900 text-white font-semibold py-2 rounded-lg cursor-pointer"
                >
                  {changingPassword ? (
                    <span className="inline-flex items-center gap-2">
                      <Loader2 className="w-4 h-4 animate-spin" />
                      Changing Password...
                    </span>
                  ) : (
                    "Change Password"
                  )}
                </Button>
              </form>
            </div>
          </div>
        </TabsContent>

        <TabsContent value="orders" className="w-full">
          <MyOrder />
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default Profile;