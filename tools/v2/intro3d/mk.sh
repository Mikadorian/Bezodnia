rm -f film; g++ -std=c++17 -O3 -march=native -ffast-math -fopenmp -o film main.cpp core.cpp 2>&1 | grep -E "error|undefined" | head
