import React from "react";

import {
  View,
  ActivityIndicator,
  StyleSheet,
} from "react-native";

import {
  NavigationContainer,
} from "@react-navigation/native";

import {
  createNativeStackNavigator,
} from "@react-navigation/native-stack";

import { useAuth } from "../context/AuthContext";


// Import Screens
import LoginScreen from "../screens/LoginScreen";

import SignupScreen from "../screens/SignupScreen";

import HomeScreen from "../screens/HomeScreen";

import CreateTicketScreen from "../screens/CreateTicketScreen";

import MyTicketsScreen from "../screens/MyTicketsScreen";

import TicketDetailsScreen from "../screens/TicketDetailsScreen";


// Create Stack Navigator
const Stack = createNativeStackNavigator();


export default function AppNavigator() {

  const {
    user,
    loading,
    isAuthenticated,
  } = useAuth();


  // Authentication Loading
  if (loading) {

    return (

      <View style={styles.loader}>

        <ActivityIndicator
          size="large"
          color="#2563eb"
        />

      </View>

    );

  }


  return (

    <NavigationContainer>

      <Stack.Navigator

        screenOptions={{

          headerStyle: {
            backgroundColor: "#ffffff",
          },

          headerTintColor: "#0f172a",

          headerTitleStyle: {
            fontWeight: "600",
          },

          headerShadowVisible: false,

          contentStyle: {
            backgroundColor: "#f8fafc",
          },

        }}

      >


        {isAuthenticated && user?.role === "user" ? (

          // ==================================
          // PROTECTED MOBILE SCREENS
          // ==================================

          <Stack.Group navigationKey="user">


            <Stack.Screen

              name="Home"

              component={HomeScreen}

              options={{
                title: "PulseBoard",
                headerShown: false,
              }}

            />


            <Stack.Screen

              name="CreateTicket"

              component={CreateTicketScreen}

              options={{
                title: "Generate Ticket",
              }}

            />


            <Stack.Screen

              name="MyTickets"

              component={MyTicketsScreen}

              options={{
                title: "My Tickets",
              }}

            />


            <Stack.Screen

              name="TicketDetails"

              component={TicketDetailsScreen}

              options={{
                title: "Ticket Details",
              }}

            />


          </Stack.Group>

        ) : (

          // ==================================
          // PUBLIC AUTHENTICATION SCREENS
          // ==================================

          <Stack.Group navigationKey="guest">


            <Stack.Screen

              name="Login"

              component={LoginScreen}

              options={{
                headerShown: false,
              }}

            />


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


const styles = StyleSheet.create({

  loader: {

    flex: 1,

    justifyContent: "center",

    alignItems: "center",

    backgroundColor: "#f8fafc",

  },

});