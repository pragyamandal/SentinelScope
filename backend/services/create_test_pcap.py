from scapy.all import Ether, IP, TCP, Raw, wrpcap

# Build a TCP packet carrying a raw HTTP GET request with a SQLi URL
http_payload = (
    b"GET http://evil.com?id=1%20OR%201=1 HTTP/1.1\r\n"
    b"Host: evil.com\r\n"
    b"Connection: close\r\n"
    b"\r\n"
)

packet = (
    Ether()
    / IP(src="192.168.1.10", dst="93.184.216.34")
    / TCP(sport=12345, dport=80, flags="PA")
    / Raw(load=http_payload)
)

output_path = r"test.pcap"
wrpcap(output_path, [packet])
print(f"Test PCAP created successfully: {output_path}")
