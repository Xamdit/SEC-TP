import { Injectable } from "@angular/core";
import { HttpClient, HttpParams } from "@angular/common/http";
import { Observable } from "rxjs";
import {
  VariantOption,
  VariantOptionValue,
  CreateVariantOptionDto,
  CreateVariantOptionValueDto,
  UpdateVariantOptionDto,
  ApiResponse,
  PaginatedResponse,
} from "../models/types";

@Injectable({
  providedIn: "root",
})
export class VariantOptionService {
  private readonly baseUrl = "http://localhost:3000/api/variant-options";

  constructor(private http: HttpClient) {}

  getAll(
    page: number = 1,
    limit: number = 10,
    search?: string,
    includeValues: boolean = false
  ): Observable<PaginatedResponse<VariantOption>> {
    let params = new HttpParams()
      .set("page", page.toString())
      .set("limit", limit.toString());

    if (search) {
      params = params.set("search", search);
    }

    if (includeValues) {
      params = params.set("includeValues", "true");
    }

    return this.http.get<PaginatedResponse<VariantOption>>(this.baseUrl, {
      params,
    });
  }

  getById(
    id: string,
    includeValues: boolean = false
  ): Observable<ApiResponse<VariantOption>> {
    let params = new HttpParams();
    if (includeValues) {
      params = params.set("includeValues", "true");
    }

    return this.http.get<ApiResponse<VariantOption>>(`${this.baseUrl}/${id}`, {
      params,
    });
  }

  create(data: CreateVariantOptionDto): Observable<ApiResponse<VariantOption>> {
    return this.http.post<ApiResponse<VariantOption>>(this.baseUrl, data);
  }

  update(
    id: string,
    data: UpdateVariantOptionDto
  ): Observable<ApiResponse<VariantOption>> {
    return this.http.put<ApiResponse<VariantOption>>(
      `${this.baseUrl}/${id}`,
      data
    );
  }

  delete(id: string): Observable<ApiResponse<void>> {
    return this.http.delete<ApiResponse<void>>(`${this.baseUrl}/${id}`);
  }

  // Variant Option Values methods
  getValues(optionId: string): Observable<ApiResponse<VariantOptionValue[]>> {
    return this.http.get<ApiResponse<VariantOptionValue[]>>(
      `${this.baseUrl}/${optionId}/values`
    );
  }

  createValue(
    optionId: string,
    data: CreateVariantOptionValueDto
  ): Observable<ApiResponse<VariantOptionValue>> {
    return this.http.post<ApiResponse<VariantOptionValue>>(
      `${this.baseUrl}/${optionId}/values`,
      data
    );
  }

  updateValue(
    optionId: string,
    valueId: string,
    data: CreateVariantOptionValueDto
  ): Observable<ApiResponse<VariantOptionValue>> {
    return this.http.put<ApiResponse<VariantOptionValue>>(
      `${this.baseUrl}/${optionId}/values/${valueId}`,
      data
    );
  }

  deleteValue(
    optionId: string,
    valueId: string
  ): Observable<ApiResponse<void>> {
    return this.http.delete<ApiResponse<void>>(
      `${this.baseUrl}/${optionId}/values/${valueId}`
    );
  }
}
