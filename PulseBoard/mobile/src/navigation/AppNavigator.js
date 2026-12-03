import React from "react";

import {
  View,
  Text,
  StatusBar,
  StyleSheet,
} from "react-native";

import {
  NavigationContainer,
  DarkTheme,
} from "@react-navigation/native";

import {
  createNativeStackNavigator,
} from "@react-navigation/native-stack";

import { LinearGradient } from "expo-linear-gradient";

import { Ionicons } from "@expo/vector-icons";

import { useAuth } from "../context/AuthContext";

import Loader from "../components/Loader";


// ==========================================
// IMPORT EXISTING SCREENS
// ==========================================

import LoginScreen from "../screens/LoginScreen";

import SignupScreen from "../screens/SignupScreen";

import HomeScreen from "../screens/HomeScreen";

import CreateTicketScreen from "../screens/CreateTicketScreen";

import MyTicketsScreen from "../screens/MyTicketsScreen";

import TicketDetailsScreen from "../screens/TicketDetailsScreen";


// ==========================================
// IMPORT CUSTOMER PROFILE SCREENS (NEW)
// ==========================================

import ProfileScreen from "../screens/ProfileScreen";

import EditProfileScreen from "../screens/EditProfileScreen";

import ChangePasswordScreen from "../screens/ChangePasswordScreen";


// ==========================================
// CREATE STACK NAVIGATOR
// ==========================================

const Stack = createNativeStackNavigator();


// ==========================================
// DARK AURORA NAVIGATION THEME
// ==========================================

const AuroraTheme = {

  ...DarkTheme,

  dark: true,

  colors: {

    ...DarkTheme.colors,

    primary: "#a78bfa",

    background: "#080b19",

    card: "#15182c",

    text: "#f1f5f9",

    border: "rgba(167,139,250,0.15)",

    notification: "#fb7185",

  },

};


// ==========================================
// APP NAVIGATOR
// ==========================================

export default function AppNavigator() {

  const {

    user,

    loading,

    isAuthenticated,

  } = useAuth();


  // ========================================
  // AUTHENTICATION LOADING SCREEN
  // ========================================

  if (loading) {

    return (

      <View style={styles.loader}>

        <StatusBar
          barStyle="light-content"
          backgroundColor="#080b19"
        />


        {/* Aurora Background */}

        <LinearGradient

          colors={[
            "#080b19",
            "#18152e",
            "#0b1525",
          ]}

          locations={[0, 0.5, 1]}

          style={StyleSheet.absoluteFillObject}

        />


        {/* Purple Aurora Effect */}

        <View
          pointerEvents="none"
          style={styles.purpleAurora}
        />


        {/* Cyan Aurora Effect */}

        <View
          pointerEvents="none"
          style={styles.cyanAurora}
        />


        {/* PulseBoard Brand */}

        <View style={styles.brandContainer}>

          <View style={styles.logoWrapper}>

            <LinearGradient

              colors={[
                "#8b5cf6",
                "#6366f1",
                "#4f46e5",
              ]}

              start={{ x: 0, y: 0 }}

              end={{ x: 1, y: 1 }}

              style={styles.logo}

            >

              <Ionicons
                name="pulse"
                size={42}
                color="#ffffff"
              />

            </LinearGradient>

          </View>


          <Text style={styles.brandName}>

            PulseBoard

          </Text>


          <Text style={styles.brandSubtitle}>

            SERVICE SUPPORT PORTAL

          </Text>

        </View>


        {/* Authentication Loader */}

        <Loader

          message="Checking your session..."

          color="#a78bfa"

          size="large"

          containerStyle={styles.loadingContainer}

          textStyle={styles.loadingText}

        />


        {/* Footer */}

        <View style={styles.footer}>

          <View style={styles.secureRow}>

            <Ionicons
              name="shield-checkmark-outline"
              size={16}
              color="#67e8f9"
            />

            <Text style={styles.secureText}>

              Secure Customer Access

            </Text>

          </View>


          <Text style={styles.copyright}>

            © {new Date().getFullYear()} PulseBoard

          </Text>

        </View>

      </View>

    );

  }


  // ========================================
  // MAIN NAVIGATION
  // ========================================

  return (

    <NavigationContainer theme={AuroraTheme}>

      <StatusBar

        barStyle="light-content"

        backgroundColor="#080b19"

      />


      <Stack.Navigator

        screenOptions={{

          // Dark Navigation Header

          headerStyle: {
            backgroundColor: "#15182c",
          },


          // Back Button Color

          headerTintColor: "#c4b5fd",


          // Header Title

          headerTitleStyle: {
            color: "#f1f5f9",
            fontSize: 18,
            fontWeight: "700",
          },


          headerTitleAlign: "center",


          // Remove Default Header Shadow

          headerShadowVisible: false,


          // Minimal Back Button

          headerBackButtonDisplayMode: "minimal",


          // Dark Screen Background

          contentStyle: {
            backgroundColor: "#080b19",
          },


          // Screen Transition Animation

          animation: "slide_from_right",

          animationDuration: 250,

          gestureEnabled: true,

        }}

      >


        {isAuthenticated && user?.role === "user" ? (

          // ==================================
          // PROTECTED MOBILE SCREENS
          // ==================================

          <Stack.Group navigationKey="user">


            {/* Home Screen */}

            <Stack.Screen

              name="Home"

              component={HomeScreen}

              options={{

                title: "PulseBoard",

                headerShown: false,

              }}

            />


            {/* Generate Ticket Screen */}

            <Stack.Screen

              name="CreateTicket"

              component={CreateTicketScreen}

              options={{

                title: "Generate Ticket",

              }}

            />


            {/* My Tickets Screen */}

            <Stack.Screen

              name="MyTickets"

              component={MyTicketsScreen}

              options={{

                title: "My Tickets",

              }}

            />


            {/* Ticket Details Screen */}

            <Stack.Screen

              name="TicketDetails"

              component={TicketDetailsScreen}

              options={{

                title: "Ticket Details",

              }}

            />


            {/* ==================================
                CUSTOMER PROFILE SCREENS (NEW)
                ================================== */}


            {/* My Profile Screen */}

            <Stack.Screen

              name="Profile"

              component={ProfileScreen}

              options={{

                title: "My Profile",

              }}

            />


            {/* Edit Profile Screen */}

            <Stack.Screen

              name="EditProfile"

              component={EditProfileScreen}

              options={{

                title: "Edit Profile",

              }}

            />


            {/* Change Password Screen */}

            <Stack.Screen

              name="ChangePassword"

              component={ChangePasswordScreen}

              options={{

                title: "Change Password",

              }}

            />


          </Stack.Group>

        ) : (

          // ==================================
          // PUBLIC AUTHENTICATION SCREENS
          // ==================================

          <Stack.Group navigationKey="guest">


            {/* Login Screen */}

            <Stack.Screen

              name="Login"

              component={LoginScreen}

              options={{

                headerShown: false,

              }}

            />


            {/* Signup Screen */}

            <Stack.Screen

              name="Signup"

              component={SignupScreen}

              options={{

                headerShown: false,

              }}

            />


          </Stack.Group>

        )}


      </Stack.Navigator>

    </NavigationContainer>

  );

}


// ==========================================
// DARK AURORA NAVIGATION STYLES
// ==========================================

const styles = StyleSheet.create({

  // ========================================
  // LOADING SCREEN
  // ========================================

  loader: {

    flex: 1,

    justifyContent: "center",

    alignItems: "center",

    backgroundColor: "#080b19",

    paddingHorizontal: 24,

    overflow: "hidden",

  },


  // ========================================
  // AURORA BACKGROUND
  // ========================================

  purpleAurora: {

    position: "absolute",

    top: -130,

    right: -150,

    width: 380,

    height: 420,

    borderRadius: 220,

    backgroundColor:
      "rgba(139,92,246,0.09)",

  },


  cyanAurora: {

    position: "absolute",

    bottom: -150,

    left: -150,

    width: 400,

    height: 430,

    borderRadius: 230,

    backgroundColor:
      "rgba(34,211,238,0.06)",

  },


  // ========================================
  // BRAND CONTAINER
  // ========================================

  brandContainer: {

    alignItems: "center",

    marginBottom: 25,

  },


  logoWrapper: {

    padding: 6,

    borderRadius: 27,

    backgroundColor:
      "rgba(139,92,246,0.10)",

    borderWidth: 1,

    borderColor:
      "rgba(167,139,250,0.25)",

    shadowColor: "#8b5cf6",

    shadowOffset: {
      width: 0,
      height: 0,
    },

    shadowOpacity: 0.35,

    shadowRadius: 20,

    elevation: 5,

  },


  logo: {

    width: 76,

    height: 76,

    borderRadius: 22,

    justifyContent: "center",

    alignItems: "center",

  },


  brandName: {

    color: "#f8fafc",

    fontSize: 32,

    fontWeight: "800",

    letterSpacing: -0.8,

    marginTop: 20,

  },


  brandSubtitle: {

    color: "#a5b4fc",

    fontSize: 10,

    fontWeight: "700",

    letterSpacing: 2.3,

    marginTop: 9,

    textAlign: "center",

  },


  // ========================================
  // AUTHENTICATION LOADER
  // ========================================

  loadingContainer: {

    alignItems: "center",

    justifyContent: "center",

    paddingVertical: 25,

  },


  loadingText: {

    color: "#94a3b8",

    fontSize: 13,

    fontWeight: "500",

    marginTop: 20,

  },


  // ========================================
  // FOOTER
  // ========================================

  footer: {

    position: "absolute",

    bottom: 45,

    left: 20,

    right: 20,

    alignItems: "center",

  },


  secureRow: {

    flexDirection: "row",

    alignItems: "center",

    justifyContent: "center",

    gap: 7,

    marginBottom: 12,

  },


  secureText: {

    color: "#67e8f9",

    fontSize: 11,

    fontWeight: "500",

  },


  copyright: {

    color: "#64748b",

    fontSize: 10,

    textAlign: "center",

  },

});