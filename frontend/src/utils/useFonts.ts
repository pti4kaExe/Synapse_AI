import * as Font from 'expo-font';
import { useEffect, useState } from 'react';

export default function useFonts() {
    const [fontsLoaded, setFontsLoaded] = useState(false);

    useEffect(() => {
        async function loadFonts() {
            await Font.loadAsync({
                "SpaceGrotesk": require("../../assets/fonts/SpaceGrotesk.ttf"),
                "Montserrat": require("../../assets/fonts/Montserrat.ttf"),
                "Poppins": require("../../assets/fonts/Poppins.ttf"),
                "Raleway": require("../../assets/fonts/Raleway.ttf"),

                
            });
            setFontsLoaded(true);
        }

        loadFonts();
    }, []);

    return fontsLoaded;
}