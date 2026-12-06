import React, { useEffect, useRef, useState } from "react";
import {
  User,
  Bell,
  Shield,
  LogOut,
  ChevronRight,
  Camera,
  Lock,
  Palette,
} from "lucide-react";
import API from "../api/axios";
import { useAuth } from "../context/AuthContext";
import { useTheme } from "../context/ThemeContext";

const Settings = () => {
  const fileInputRef = useRef(null);
  const [selectedFile, setSelectedFile] = useState(null);

  const { user, updateProfile, changePassword } = useAuth();
  const { theme, setTheme } = useTheme();
  useEffect(() => {
    if (user) {
      setName(user.name || "");
      setProfileImage(user.profilePic || "");
    }
  }, [user]);

  // PROFILE
  const [name, setName] = useState(user.name || "");

  const [profileImage, setProfileImage] = useState(user.profilePic || "");

  // SECURITY
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");

  // SETTINGS
  const [notifications, setNotifications] = useState(false);

  // OPEN/CLOSE
  const [showProfile, setShowProfile] = useState(false);
  const [showPrivacy, setShowPrivacy] = useState(false);

  useEffect(() => {
    setNotifications(Notification.permission === "granted");
  }, []);

  // NOTIFICATIONS
  const enableNotifications = async () => {
    if (!("Notification" in window)) {
      alert("Notifications are not supported");
      return;
    }

    if (Notification.permission === "granted") {
      setNotifications(true);

      new Notification("Notifications Enabled 🔥", {
        body: "Workout reminders are active",
        icon: "/logo.png",
      });

      return;
    }

    if (Notification.permission === "denied") {
      alert("Notifications are blocked. Enable them from browser settings.");
      return;
    }

    const permission = await Notification.requestPermission();

    if (permission === "granted") {
      setNotifications(true);

      new Notification("Workout Reminder 💪", {
        body: "Notifications are now active",
        icon: "/logo.png",
      });
    }
  };

  // PROFILE IMAGE
  const handleImageUpload = (e) => {
    const file = e.target.files[0];

    if (!file) return;

    setSelectedFile(file);

    // preview only
    setProfileImage(URL.createObjectURL(file));
  };

  // SAVE PROFILE
  const saveProfile = async () => {
    const formData = new FormData();

    formData.append("name", name);

    if (selectedFile) {
      formData.append("profilePic", selectedFile);
    }

    const res = await updateProfile(formData);

    if (res.success) {
      alert("Profile updated");
    } else {
      alert(res.message);
    }
  };

  // CHANGE PASSWORD
  const handlePasswordChange = async () => {
    const res = await changePassword({
      currentPassword,
      newPassword,
    });

    alert(res.message);
  };

  const settingItem =
    "flex items-center justify-between p-4 rounded-2xl bg-[#111] hover:bg-[#1a1a22] transition-all cursor-pointer";

  return (
    <div className="min-h-screen  p-2 ">
      <div className="max-w-3xl mx-auto p-4 rounded-lg opacity-85 ">
        {/* HEADER */}
        <div className="mb-8">
          <h1 className="text-3xl   berserk-font ">Settings</h1>
          <p className="text-gray-400 mt-1">
            Manage your preferences and account
          </p>
        </div>

        {/* ACCOUNT */}
        <div className="mb-8">
          <h2 className="text-sm uppercase tracking-widest text-gray-500 mb-3">
            Account
          </h2>

          <div className="space-y-3">
            {/* PROFILE */}
            <div>
              <div
                onClick={() => setShowProfile(!showProfile)}
                className={settingItem}
              >
                <div className="flex items-center gap-3">
                  <div className="p-2 rounded-xl bg-[#1a1a22]">
                    <User size={18} />
                  </div>

                  <div>
                    <p className="font-medium">Profile</p>
                    <p className="text-sm text-gray-400">
                      Edit your account details
                    </p>
                  </div>
                </div>

                <ChevronRight
                  size={18}
                  className={`text-gray-500 transition-all ${
                    showProfile ? "rotate-90" : ""
                  }`}
                />
              </div>

              {showProfile && (
                <div className="mt-3 bg-[#111] rounded-2xl p-5">
                  {/* IMAGE */}
                  <div className="flex justify-center mb-5">
                    <div className="relative">
                      <img
                        src={
                          profileImage ||
                          "https://ui-avatars.com/api/?name=User"
                        }
                        alt=""
                        className="w-24 h-24 rounded-full object-cover border-2 border-red-600"
                      />

                      <button
                        onClick={() => fileInputRef.current.click()}
                        className="
                          absolute bottom-0 right-0
                          bg-red-600 p-2 rounded-full
                        "
                      >
                        <Camera size={14} />
                      </button>

                      <input
                        ref={fileInputRef}
                        type="file"
                        accept="image/*"
                        hidden
                        onChange={handleImageUpload}
                      />
                    </div>
                  </div>

                  {/* NAME */}
                  <div className="mb-4">
                    <label className="text-sm text-gray-400 block mb-2">
                      Name
                    </label>

                    <input
                      type="text"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      className="
                        w-full bg-[#1a1a22]
                        border border-[#222]
                        rounded-xl p-3
                        outline-none
                        focus:border-red-600
                      "
                    />
                  </div>

                  <button
                    onClick={saveProfile}
                    className="
                      w-full bg-red-600 hover:bg-red-700
                      py-3 rounded-xl transition-all
                    "
                  >
                    Save Profile
                  </button>
                </div>
              )}
            </div>

            {/* PRIVACY */}
            <div>
              <div
                onClick={() => setShowPrivacy(!showPrivacy)}
                className={settingItem}
              >
                <div className="flex items-center gap-3">
                  <div className="p-2 rounded-xl bg-[#1a1a22]">
                    <Shield size={18} />
                  </div>

                  <div>
                    <p className="font-medium">Privacy & Security</p>
                    <p className="text-sm text-gray-400">
                      Password and authentication
                    </p>
                  </div>
                </div>

                <ChevronRight
                  size={18}
                  className={`text-gray-500 transition-all ${
                    showPrivacy ? "rotate-90" : ""
                  }`}
                />
              </div>

              {showPrivacy && (
                <div className="mt-3 bg-[#111] rounded-2xl p-5">
                  <div className="space-y-4">
                    <div>
                      <label className="text-sm text-gray-400 block mb-2">
                        Current Password
                      </label>

                      <div className="relative">
                        <Lock
                          size={16}
                          className="absolute left-3 top-4 text-gray-500"
                        />

                        <input
                          type="password"
                          value={currentPassword}
                          onChange={(e) => setCurrentPassword(e.target.value)}
                          className="
                            w-full bg-[#1a1a22]
                            border border-[#222]
                            rounded-xl py-3 pl-10 pr-3
                            outline-none
                            focus:border-red-600
                          "
                        />
                      </div>
                    </div>

                    <div>
                      <label className="text-sm text-gray-400 block mb-2">
                        New Password
                      </label>

                      <div className="relative">
                        <Lock
                          size={16}
                          className="absolute left-3 top-4 text-gray-500"
                        />

                        <input
                          type="password"
                          value={newPassword}
                          onChange={(e) => setNewPassword(e.target.value)}
                          className="
                            w-full bg-[#1a1a22]
                            border border-[#222]
                            rounded-xl py-3 pl-10 pr-3
                            outline-none
                            focus:border-red-600
                          "
                        />
                      </div>
                    </div>

                    <button
                      onClick={handlePasswordChange}
                      className="
                        w-full bg-red-600 hover:bg-red-700
                        py-3 rounded-xl transition-all
                      "
                    >
                      Change Password
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* PREFERENCES */}
        <div className="mb-8">
          <h2 className="text-sm uppercase tracking-widest text-gray-500 mb-3">
            Preferences
          </h2>

          <div className="space-y-3">
            {/* NOTIFICATIONS */}
            <div className={settingItem}>
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-xl bg-[#1a1a22]">
                  <Bell size={18} />
                </div>

                <div>
                  <p className="font-medium">Notifications</p>
                  <p className="text-sm text-gray-400">
                    Workout reminders and updates
                  </p>
                </div>
              </div>

              <button
                aria-label="Workout notifications"
                aria-pressed={notifications}
                onClick={() => {
                  if (!notifications) {
                    enableNotifications();
                  } else {
                    setNotifications(false);
                  }
                }}
                className={`w-12 h-6 rounded-full transition-all relative ${
                  notifications ? "bg-red-600" : "bg-gray-700"
                }`}
              >
                <div
                  className={`absolute top-1 w-4 h-4 rounded-full bg-white transition-all ${
                    notifications ? "left-7" : "left-1"
                  }`}
                />
              </button>
            </div>

            {/* THEME */}
            <div className={settingItem}>
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-xl bg-[#1a1a22]">
                  <Palette size={18} />
                </div>

                <div>
                  <p className="font-medium">Theme</p>
                  <p className="text-sm text-gray-400">Choose the app appearance</p>
                </div>
              </div>

              <select
                value={theme}
                onChange={(event) => setTheme(event.target.value)}
                aria-label="Choose theme"
                className="rounded-lg border border-red-900/50 bg-[#1a1a22] px-3 py-2 text-sm outline-none focus:border-red-600"
              >
                <option value="light">Light</option>
                <option value="dark">Dark</option>
                <option value="berserkX">BerserkX</option>
              </select>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Settings;
